using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.UnassignCandidate
{
    public record UnassignCandidateCommandResult : BaseCommandResult
    {
    }

    public record UnassignCandidateCommand : IRequest<UnassignCandidateCommandResult>
    {
        public Guid AssessmentId { get; set; }
        public Guid CandidateId { get; set; }
    }

    public class UnassignCandidateCommandHandler : IRequestHandler<UnassignCandidateCommand, UnassignCandidateCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public UnassignCandidateCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<UnassignCandidateCommandResult> Handle(UnassignCandidateCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var assessmentCandidate = await _context.AssessmentCandidates
                    .FirstOrDefaultAsync(ac => ac.AssessmentId == request.AssessmentId 
                                            && ac.CandidateId == request.CandidateId, 
                                            cancellationToken);

                if (assessmentCandidate == null)
                {
                    return new UnassignCandidateCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assignment not found" }
                    };
                }

                _context.AssessmentCandidates.Remove(assessmentCandidate);
                await _context.SaveChangesAsync(cancellationToken);

                return new UnassignCandidateCommandResult
                {
                    IsSuccess = true
                };
            }
            catch (Exception ex)
            {
                return new UnassignCandidateCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
