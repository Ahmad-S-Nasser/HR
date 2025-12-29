using Application.Utilities.Models;
using MediatR;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Domain.Models;
using Infrastructure;
using System.Text.RegularExpressions;
using Application.Common.Interfaces;
using Microsoft.Extensions.Configuration;

namespace Application.AI.Commands.DownloadRankResult
{
    public record DownloadRankResultCommand : IRequest<BaseCommandResult>
    {
        public string JobId { get; init; }
    }

    public class DownloadRankResultCommandHandler : IRequestHandler<DownloadRankResultCommand, BaseCommandResult>
    {
        private readonly HttpClient _httpClient;
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;
        private readonly IConfiguration _configuration;

        public DownloadRankResultCommandHandler(
            HttpClient httpClient, 
            ApplicationDbContext context,
            IEmailService emailService,
            IConfiguration configuration)
        {
            _httpClient = httpClient;
            _httpClient.BaseAddress = new Uri("http://localhost:8000");
            _context = context;
            _emailService = emailService;
            _configuration = configuration;
        }
        
        // Helper method to extract email from CV response text
        private string? ExtractEmailFromResponse(string? response)
        {
            if (string.IsNullOrEmpty(response)) return null;
            
            // Simple regex to extract email
            var emailRegex = new Regex(@"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b");
            var match = emailRegex.Match(response);
            return match.Success ? match.Value : null;
        }

        public async Task<BaseCommandResult> Handle(DownloadRankResultCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var response = await _httpClient.GetAsync($"/rank/downloadAll?job_id={request.JobId}", cancellationToken);

                response.EnsureSuccessStatusCode();

                var fileBytes = await response.Content.ReadAsByteArrayAsync(cancellationToken);
                var jsonString = System.Text.Encoding.UTF8.GetString(fileBytes);

                var rootList = JsonSerializer.Deserialize<List<Root>>(jsonString, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });


                if (rootList == null || !rootList.Any())
                    throw new Exception("No data returned from AI service.");


                var rankProcess = await _context.RankProcesses
                   .FirstOrDefaultAsync(rp => rp.JobId == request.JobId, cancellationToken);
                if (rankProcess == null)
                    throw new Exception($"Rank process with JobId {request.JobId} not found.");
                if (rankProcess.Status != "completed")
                {



                    foreach (var root in rootList)
                    {
                        var emailSubject = root?.emailSubject;
                        var jobId = await _context.Job
                            .Where(j => j.EmailSubject == emailSubject)
                            .Select(j => j.Id)
                            .FirstOrDefaultAsync(cancellationToken);
                        if (jobId == Guid.Empty)
                        {
                            // If no matching job is found, skip this entry
                            continue;
                        }
                        var rankResult = new RankResult
                        {
                            GeneratedAt = DateTime.UtcNow,
                            AIJobId = request.JobId,
                            JobId = jobId,
                            Candidates = root?.summary?.job?.all?
                         .Select(a => new Candidate
                         {
                             Name = a?.name ?? "",
                             Rating = a?.rating ?? 0,
                             Match = a?.match ?? ""
                         })
                        .ToList() ?? new List<Candidate>()
                        };

                        // Match CandidateCVs and validate user existence
                        if (root?.AllCvs != null && rankResult.Candidates != null)
                        {
                            var candidatesToRemove = new List<Candidate>();
                            
                            foreach (var cv in root.AllCvs)
                            {
                                if (cv == null) continue;

                                var candidate = rankResult.Candidates
                                    .FirstOrDefault(c =>
                                        string.Equals(c.Name, cv.name, StringComparison.OrdinalIgnoreCase) &&
                                        c.Rating == cv.rating);

                                if (candidate != null)
                                {
                                    // Extract email from CV response or use email field if provided
                                    string? candidateEmail = cv.email ?? ExtractEmailFromResponse(cv.response);
                                    
                                    // Only create candidate if user exists in system
                                    if (!string.IsNullOrEmpty(candidateEmail))
                                    {
                                        var user = await _context.Users
                                            .FirstOrDefaultAsync(u => u.Email.ToLower() == candidateEmail.ToLower(), cancellationToken);
                                        
                                        if (user != null)
                                        {
                                            // User exists - link the candidate
                                            candidate.Email = candidateEmail;
                                            candidate.UserId = user.Id;
                                            
                                            candidate.CandidateCv = new CandidateCv
                                            {
                                                FileName = cv.file_name,
                                                JobTitle = cv.job_title,
                                                Strengths = cv.strengths ?? new List<string>(),
                                                Weaknesses = cv.weaknesses ?? new List<string>(),
                                                Response = cv.response
                                            };
                                        }
                                        else
                                        {
                                            // User doesn't exist - mark for removal
                                            candidatesToRemove.Add(candidate);
                                        }
                                    }
                                    else
                                    {
                                        // No email found - mark for removal
                                        candidatesToRemove.Add(candidate);
                                    }
                                }
                            }
                            
                            // Remove candidates without user accounts
                            foreach (var candidateToRemove in candidatesToRemove)
                            {
                                rankResult.Candidates.Remove(candidateToRemove);
                            }
                        }

                        // Match TopCandidates
                        if (root?.summary?.job?.top3 != null && rankResult.Candidates != null)
                        {
                            foreach (var top in root.summary.job.top3)
                            {
                                if (top == null) continue;

                                var candidate = rankResult.Candidates
                                    ?.FirstOrDefault(c =>
                                        string.Equals(c.Name, top.name, StringComparison.OrdinalIgnoreCase) &&
                                        c.Rating == top.rating);

                                if (candidate != null)
                                {
                                    candidate.TopCandidate = new TopCandidate
                                    {
                                        Strengths = top.strengths ?? new List<string>(),
                                        Weaknesses = top.weaknesses ?? new List<string>()
                                    };
                                }
                            }
                        }

                        _context.RankResults.Add(rankResult);

                        // Send email notifications to candidates with linked users
                        var frontendUrl = _configuration["FrontendUrl"] ?? "http://localhost:5173";
                        foreach (var candidate in rankResult.Candidates.Where(c => !string.IsNullOrEmpty(c.UserId) && !string.IsNullOrEmpty(c.Email)))
                        {
                            try
                            {
                                var analysisLink = $"{frontendUrl}/cv-analysis?jobId={jobId}";
                                var userName = await _context.Users
                                    .Where(u => u.Id == candidate.UserId.ToString())
                                    .Select(u => u.Name)
                                    .FirstOrDefaultAsync(cancellationToken) ?? candidate.Name;

                                await _emailService.SendCVAnalysisReadyEmailAsync(
                                    candidate.Email,
                                    userName,
                                    rankResult.Job?.Title ?? "Position",
                                    candidate.Match,
                                    candidate.Rating,
                                    analysisLink
                                );
                            }
                            catch (Exception emailEx)
                            {
                                // Log but don't fail the entire process if email fails
                                Console.WriteLine($"Failed to send email to {candidate.Email}: {emailEx.Message}");
                            }
                        }



                    }

                    rankProcess.Status = "completed";
                    _context.RankProcesses.Update(rankProcess);
                }
                // Update the RankProcess status to Completed




                await _context.SaveChangesAsync(cancellationToken);

                return new BaseCommandResult
                {
                    IsSuccess = true
                };
            }
            catch (Exception ex)
            {
                return new BaseCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
