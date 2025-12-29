using Application.AI.Commands.GetJobResults;
using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.AI.Commands.ProcessEmails
{
    public record ProcessEmailsCommandResult : BaseCommandResult
    {
        public int JobsProcessed { get; set; }
        public int CandidatesAdded { get; set; }
        public string Message { get; set; }
    }

    public record ProcessEmailsCommand : IRequest<ProcessEmailsCommandResult>
    {
    }

    public class ProcessEmailsCommandHandler : IRequestHandler<ProcessEmailsCommand, ProcessEmailsCommandResult>
    {
        private readonly HttpClient _httpClient;
        private readonly ApplicationDbContext _context;
        private readonly IMediator _mediator;

        public ProcessEmailsCommandHandler(
            HttpClient httpClient,
            ApplicationDbContext context,
            IMediator mediator)
        {
            _httpClient = httpClient;
            _httpClient.BaseAddress = new Uri("http://localhost:8000");
            _context = context;
            _mediator = mediator;
        }

        public async Task<ProcessEmailsCommandResult> Handle(ProcessEmailsCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Call /process-emails endpoint to trigger email processing
                // This makes the Python AI service fetch emails and analyze CVs
                var response = await _httpClient.PostAsync("/process-emails", null, cancellationToken);
                
                // Check if the request was successful
                if (!response.IsSuccessStatusCode)
                {
                    return new ProcessEmailsCommandResult
                    {
                        IsSuccess = false,
                        Errors = { $"Python AI service returned error: {response.StatusCode}" }
                    };
                }

                // After /process-emails completes, call GetJobResultsCommand for each job
                int jobsProcessed = 0;
                int candidatesAdded = 0;

                // Get all jobs from database to match with email subjects
                var allJobs = await _context.Job
                    .Where(j => !string.IsNullOrEmpty(j.EmailSubject) && j.Status == Domain.Models.JobStatus.Published)
                    .ToListAsync(cancellationToken);

                foreach (var job in allJobs)
                {
                    try
                    {
                        // Call GetJobResultsCommand for this job with SaveToDatabase = true
                        var getJobResultsCommand = new GetJobResultsCommand
                        {
                            EmailSubject = job.EmailSubject,
                            SaveToDatabase = true
                        };

                        var result = await _mediator.Send(getJobResultsCommand, cancellationToken);

                        if (result.IsSuccess && result.CandidatesAdded > 0)
                        {
                            jobsProcessed++;
                            candidatesAdded += result.CandidatesAdded;
                        }
                    }
                    catch (Exception jobEx)
                    {
                        Console.WriteLine($"Error processing job {job.Title}: {jobEx.Message}");
                        continue;
                    }
                }

                return new ProcessEmailsCommandResult
                {
                    IsSuccess = true,
                    JobsProcessed = jobsProcessed,
                    CandidatesAdded = candidatesAdded,
                    Message = $"Processed {jobsProcessed} jobs with {candidatesAdded} candidates"
                };
            }
            catch (Exception ex)
            {
                return new ProcessEmailsCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
