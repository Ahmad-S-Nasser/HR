using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.ChangeAssessmentStatus
{
    public record ChangeAssessmentStatusCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record ChangeAssessmentStatusCommand : IRequest<ChangeAssessmentStatusCommandResult>
    {
        public Guid Id { get; set; }
        public AssessmentStatus Status { get; set; }
    }

    public class ChangeAssessmentStatusCommandHandler : IRequestHandler<ChangeAssessmentStatusCommand, ChangeAssessmentStatusCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public ChangeAssessmentStatusCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ChangeAssessmentStatusCommandResult> Handle(ChangeAssessmentStatusCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var assessment = await _context.Assessments
                    .Include(a => a.Questions)
                    .FirstOrDefaultAsync(a => a.Id == request.Id, cancellationToken);

                if (assessment == null)
                {
                    return new ChangeAssessmentStatusCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assessment not found" }
                    };
                }

                // Validation: Cannot activate assessment without questions
                if (request.Status == AssessmentStatus.Active && (assessment.Questions == null || assessment.Questions.Count == 0))
                {
                    return new ChangeAssessmentStatusCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.ValidationError,
                        Errors = { "Cannot activate assessment without questions" }
                    };
                }

                assessment.Status = request.Status;

                _context.Assessments.Update(assessment);
                await _context.SaveChangesAsync(cancellationToken);

                return new ChangeAssessmentStatusCommandResult
                {
                    IsSuccess = true,
                    Id = assessment.Id
                };
            }
            catch (Exception ex)
            {
                return new ChangeAssessmentStatusCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
