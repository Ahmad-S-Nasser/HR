using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.UpdateAssessment
{
    public record UpdateAssessmentCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record UpdateAssessmentCommand : IRequest<UpdateAssessmentCommandResult>
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public AssessmentType Type { get; set; }
        public int Duration { get; set; }
    }

    public class UpdateAssessmentCommandHandler : IRequestHandler<UpdateAssessmentCommand, UpdateAssessmentCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public UpdateAssessmentCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<UpdateAssessmentCommandResult> Handle(UpdateAssessmentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var assessment = await _context.Assessments
                    .FirstOrDefaultAsync(a => a.Id == request.Id, cancellationToken);

                if (assessment == null)
                {
                    return new UpdateAssessmentCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assessment not found" }
                    };
                }

                assessment.Title = request.Title;
                assessment.Type = request.Type;
                assessment.Duration = request.Duration;

                _context.Assessments.Update(assessment);
                await _context.SaveChangesAsync(cancellationToken);

                return new UpdateAssessmentCommandResult
                {
                    IsSuccess = true,
                    Id = assessment.Id
                };
            }
            catch (Exception ex)
            {
                return new UpdateAssessmentCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
