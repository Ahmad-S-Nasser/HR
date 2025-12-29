using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.Identity;
using Domain.Identity;
using Application.Common.Interfaces;

namespace Application.AI.Commands.GetJobResults
{
    public record GetJobResultsCommandResult : BaseCommandResult
    {
        public JobResultsResponseDto? Results { get; set; }
        public bool DataSaved { get; set; }
        public int CandidatesAdded { get; set; }
    }

    public record JobResultsResponseDto
    {
        [JsonPropertyName("ok")]
        public bool Ok { get; set; }
        
        [JsonPropertyName("found")]
        public bool Found { get; set; }
        
        [JsonPropertyName("email_subject")]
        public string EmailSubject { get; set; }
        
        [JsonPropertyName("generated_at")]
        public string GeneratedAt { get; set; }
        
        [JsonPropertyName("summary")]
        public SummaryDto Summary { get; set; }
        
        [JsonPropertyName("all_cvs")]
        public List<CvDetailDto> AllCvs { get; set; }
        
        [JsonPropertyName("total_candidates")]
        public int TotalCandidates { get; set; }
        
        [JsonPropertyName("results_directory")]
        public string ResultsDirectory { get; set; }
    }

    public record SummaryDto
    {
        [JsonPropertyName("job")]
        public JobSummaryDto Job { get; set; }
    }

    public record JobSummaryDto
    {
        [JsonPropertyName("all")]
        public List<CandidateSummaryDto> All { get; set; }
        
        [JsonPropertyName("top3")]
        public List<TopCandidateDto> Top3 { get; set; }
    }

    public record CandidateSummaryDto
    {
        [JsonPropertyName("name")]
        public string Name { get; set; }
        
        [JsonPropertyName("rating")]
        public int Rating { get; set; }
        
        [JsonPropertyName("match")]
        public string Match { get; set; }
    }

    public record TopCandidateDto
    {
        [JsonPropertyName("name")]
        public string Name { get; set; }
        
        [JsonPropertyName("rating")]
        public int Rating { get; set; }
        
        [JsonPropertyName("match")]
        public string Match { get; set; }
        
        [JsonPropertyName("strengths")]
        public List<string> Strengths { get; set; }
        
        [JsonPropertyName("weaknesses")]
        public List<string> Weaknesses { get; set; }
    }

    public record CvDetailDto
    {
        [JsonPropertyName("file_name")]
        public string FileName { get; set; }
        
        [JsonPropertyName("job_title")]
        public string JobTitle { get; set; }
        
        [JsonPropertyName("rating")]
        public int Rating { get; set; }
        
        [JsonPropertyName("name")]
        public string Name { get; set; }
        
        [JsonPropertyName("email")]
        public string? Email { get; set; }
        
        [JsonPropertyName("match")]
        public string Match { get; set; }
        
        [JsonPropertyName("strengths")]
        public List<string> Strengths { get; set; }
        
        [JsonPropertyName("weaknesses")]
        public List<string> Weaknesses { get; set; }
        
        [JsonPropertyName("response")]
        public string Response { get; set; }
    }

    public record GetJobResultsCommand : IRequest<GetJobResultsCommandResult>
    {
        public string EmailSubject { get; init; }
        public bool SaveToDatabase { get; init; } = false;
    }

    public class GetJobResultsCommandHandler : IRequestHandler<GetJobResultsCommand, GetJobResultsCommandResult>
    {
        private readonly HttpClient _httpClient;
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetJobResultsCommandHandler(
            HttpClient httpClient,
            ApplicationDbContext context,
            UserManager<ApplicationUser> userManager,
            IEmailService emailService,
            IConfiguration configuration)
        {
            _httpClient = httpClient;
            _httpClient.BaseAddress = new Uri("http://localhost:8000");
            _context = context;
            _userManager = userManager;
        }

        public async Task<GetJobResultsCommandResult> Handle(GetJobResultsCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.EmailSubject))
                {
                    return new GetJobResultsCommandResult
                    {
                        IsSuccess = false,
                        Errors = { "Email subject is required" }
                    };
                }

                // Call /admin/job-results endpoint
                var response = await _httpClient.GetAsync(
                    $"/admin/job-results?email_subject={Uri.EscapeDataString(request.EmailSubject)}",
                    cancellationToken);

                response.EnsureSuccessStatusCode();

                // Parse the JSON response (single object)
                var jsonContent = await response.Content.ReadAsStringAsync(cancellationToken);
                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };
                var jobResults = JsonSerializer.Deserialize<JobResultsResponseDto>(jsonContent, options);

                if (jobResults == null || !jobResults.Ok || !jobResults.Found)
                {
                    return new GetJobResultsCommandResult
                    {
                        IsSuccess = false,
                        Errors = { jobResults == null ? "Failed to parse job results from Python server" : "No job results found for the specified email subject" }
                    };
                }

                // Handle null properties by initializing to empty lists
                jobResults.AllCvs ??= new List<CvDetailDto>();
                jobResults.Summary ??= new SummaryDto { Job = new JobSummaryDto() };
                jobResults.Summary.Job ??= new JobSummaryDto();
                jobResults.Summary.Job.All ??= new List<CandidateSummaryDto>();
                jobResults.Summary.Job.Top3 ??= new List<TopCandidateDto>();

                int candidatesAdded = 0;
                bool dataSaved = false;

                // If SaveToDatabase is true, save the results to database
                if (request.SaveToDatabase)
                {
                    // Find the job by email subject
                    var job = await _context.Job
                        .FirstOrDefaultAsync(j => j.EmailSubject == request.EmailSubject, cancellationToken);

                    if (job != null)
                    {
                        // Check if a RankResult already exists for this job (to avoid duplication)
                        var existingRankResult = await _context.RankResults
                            .Include(rr => rr.Candidates)
                                .ThenInclude(c => c.CandidateCv)
                            .Include(rr => rr.Candidates)
                                .ThenInclude(c => c.TopCandidate)
                            .FirstOrDefaultAsync(rr => rr.JobId == job.Id, cancellationToken);

                        RankResult rankResult;

                        if (existingRankResult != null)
                        {
                            // Update the existing RankResult's timestamp
                            rankResult = existingRankResult;
                            rankResult.GeneratedAt = DateTime.UtcNow;
                        }
                        else
                        {
                            // Create a new RankResult
                            rankResult = new RankResult
                            {
                                Id = Guid.NewGuid(),
                                AIJobId = request.EmailSubject, // Using email subject as AI job identifier
                                GeneratedAt = DateTime.UtcNow,
                                JobId = job.Id
                            };
                            _context.RankResults.Add(rankResult);
                        }

                        // Process all candidates using AllCvs (which has more complete data including email)
                        foreach (var cvDetail in jobResults.AllCvs)
                        {
                            // Check if candidate already exists (by name and email within this RankResult)
                            var existingCandidate = rankResult.Candidates
                                .FirstOrDefault(c => c.Name == cvDetail.Name && c.Email == cvDetail.Email);

                            if (existingCandidate == null)
                            {
                                // Find if this is a top candidate
                                var topCandidateDto = jobResults.Summary.Job.Top3
                                    .FirstOrDefault(tc => tc.Name == cvDetail.Name);

                                // Create or find user account for the candidate
                                string? userId = null;
                                if (!string.IsNullOrWhiteSpace(cvDetail.Email))
                                {
                                    var existingUser = await _userManager.FindByEmailAsync(cvDetail.Email);
                                    
                                    if (existingUser != null)
                                    {
                                        // User already exists, link to existing user
                                        userId = existingUser.Id;
                                    }
                                    else
                                    {
                                        // Create a new user account for the candidate
                                        var newUser = new ApplicationUser
                                        {
                                            Id = Guid.NewGuid().ToString(),
                                            UserName = cvDetail.Email,
                                            Email = cvDetail.Email,
                                            EmailConfirmed = true,
                                            Name = cvDetail.Name
                                        };

                                        var createUserResult = await _userManager.CreateAsync(newUser, "123456");
                                        
                                        if (createUserResult.Succeeded)
                                        {
                                            userId = newUser.Id;
                                            
                                            // Assign Candidate role to the new user
                                            await _userManager.AddToRoleAsync(newUser, "Candidate");
                                        }
                                    }
                                }

                                // Create new candidate
                                var candidate = new Candidate
                                {
                                    Id = Guid.NewGuid(),
                                    Name = cvDetail.Name,
                                    Email = cvDetail.Email,
                                    Rating = cvDetail.Rating,
                                    Match = cvDetail.Match,
                                    RankResultId = rankResult.Id,
                                    UserId = userId
                                };

                                // Create CandidateCv
                                var candidateCv = new CandidateCv
                                {
                                    Id = Guid.NewGuid(),
                                    FileName = cvDetail.FileName,
                                    JobTitle = job.Title,
                                    Strengths = cvDetail.Strengths ?? new List<string>(),
                                    Weaknesses = cvDetail.Weaknesses ?? new List<string>(),
                                    Response = cvDetail.Response, // Store the AI response JSON
                                    CandidateId = candidate.Id
                                };

                                _context.Candidates.Add(candidate);
                                _context.CandidateCvs.Add(candidateCv);

                                // If this is a top candidate, create TopCandidate record
                                if (topCandidateDto != null)
                                {
                                    var topCandidate = new TopCandidate
                                    {
                                        Id = Guid.NewGuid(),
                                        Strengths = topCandidateDto.Strengths ?? new List<string>(),
                                        Weaknesses = topCandidateDto.Weaknesses ?? new List<string>(),
                                        CandidateId = candidate.Id
                                    };
                                    _context.TopCandidates.Add(topCandidate);
                                }

                                candidatesAdded++;
                            }
                        }

                        await _context.SaveChangesAsync(cancellationToken);
                        dataSaved = true;
                    }
                }

                return new GetJobResultsCommandResult
                {
                    IsSuccess = true,
                    Results = jobResults,
                    DataSaved = dataSaved,
                    CandidatesAdded = candidatesAdded
                };
            }
            catch (Exception ex)
            {
                return new GetJobResultsCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
