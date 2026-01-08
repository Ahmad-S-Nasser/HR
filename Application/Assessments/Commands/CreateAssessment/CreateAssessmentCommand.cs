using Application.Services.UserService;
using Application.Services.ActivityLogger;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.CreateAssessment
{
    public record CreateAssessmentCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record CreateAssessmentCommand : IRequest<CreateAssessmentCommandResult>
    {
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public AssessmentType Type { get; set; }
        public int Duration { get; set; } // Duration in minutes
    }

    public class CreateAssessmentCommandHandler : IRequestHandler<CreateAssessmentCommand, CreateAssessmentCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IUserService _userService;
        private readonly IActivityLoggerService _logger;

        public CreateAssessmentCommandHandler(ApplicationDbContext context, IUserService userService, IActivityLoggerService logger)
        {
            _context = context;
            _userService = userService;
            _logger = logger;
        }

        public async Task<CreateAssessmentCommandResult> Handle(CreateAssessmentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Validate job exists
                var job = await _context.Job.FindAsync(new object[] { request.JobId }, cancellationToken);
                if (job == null)
                {
                    return new CreateAssessmentCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job not found" }
                    };
                }

                // Get current user
                var currentUser = await _userService.GetCurrentUserAsync();

                var assessment = new Assessment
                {
                    Id = Guid.NewGuid(),
                    Title = request.Title,
                    JobId = request.JobId,
                    Type = request.Type,
                    Duration = request.Duration,
                    Status = AssessmentStatus.Draft,
                    CreatedDate = DateTime.UtcNow,
                    Questions = new List<Question>(),
                    AssessmentCandidates = new List<AssessmentCandidate>()
                };

                await _context.Assessments.AddAsync(assessment, cancellationToken);
                await _context.SaveChangesAsync(cancellationToken);

                await _logger.LogAsync(
                     action: "Created Assessment",
                     actionType:Domain.Common.ActivityLogActionType.Assessment,
                     details: $"Created assessment '{assessment.Title}'",
                     entityId: assessment.Id.ToString()
                 );

                return new CreateAssessmentCommandResult
                {
                    IsSuccess = true,
                    Id = assessment.Id
                };
            }
            catch (Exception ex)
            {
                return new CreateAssessmentCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
