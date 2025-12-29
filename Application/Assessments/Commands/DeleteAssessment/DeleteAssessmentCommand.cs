using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.DeleteAssessment
{
    public record DeleteAssessmentCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record DeleteAssessmentCommand : IRequest<DeleteAssessmentCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class DeleteAssessmentCommandHandler : IRequestHandler<DeleteAssessmentCommand, DeleteAssessmentCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public DeleteAssessmentCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DeleteAssessmentCommandResult> Handle(DeleteAssessmentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var assessment = await _context.Assessments
                    .Include(a => a.AssessmentCandidates)
                    .FirstOrDefaultAsync(a => a.Id == request.Id, cancellationToken);

                if (assessment == null)
                {
                    return new DeleteAssessmentCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assessment not found" }
                    };
                }

                // Prevent deletion if candidates are assigned
                if (assessment.AssessmentCandidates != null && assessment.AssessmentCandidates.Any())
                {
                    return new DeleteAssessmentCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.ValidationError,
                        Errors = { "Cannot delete assessment with assigned candidates" }
                    };
                }

                _context.Assessments.Remove(assessment);
                await _context.SaveChangesAsync(cancellationToken);

                return new DeleteAssessmentCommandResult
                {
                    IsSuccess = true,
                    Id = assessment.Id
                };
            }
            catch (Exception ex)
            {
                return new DeleteAssessmentCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
