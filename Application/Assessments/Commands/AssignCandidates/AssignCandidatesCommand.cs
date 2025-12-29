using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.AssignCandidates
{
    public record AssignCandidatesCommandResult : BaseCommandResult
    {
        public int AssignedCount { get; set; }
    }

    public record AssignCandidatesCommand : IRequest<AssignCandidatesCommandResult>
    {
        public Guid AssessmentId { get; set; }
        public List<Guid> CandidateIds { get; set; }
    }

    public class AssignCandidatesCommandHandler : IRequestHandler<AssignCandidatesCommand, AssignCandidatesCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public AssignCandidatesCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AssignCandidatesCommandResult> Handle(AssignCandidatesCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Verify assessment exists
                var assessment = await _context.Assessments
                    .FirstOrDefaultAsync(a => a.Id == request.AssessmentId, cancellationToken);

                if (assessment == null)
                {
                    return new AssignCandidatesCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assessment not found" }
                    };
                }

                // Get existing assignments to avoid duplicates
                var existingAssignments = await _context.AssessmentCandidates
                    .Where(ac => ac.AssessmentId == request.AssessmentId)
                    .Select(ac => ac.CandidateId)
                    .ToListAsync(cancellationToken);

                var assignedCount = 0;

                foreach (var candidateId in request.CandidateIds)
                {
                    // Skip if already assigned
                    if (existingAssignments.Contains(candidateId))
                        continue;

                    // Verify candidate exists
                    var candidateExists = await _context.Candidates
                        .AnyAsync(c => c.Id == candidateId, cancellationToken);

                    if (!candidateExists)
                        continue;

                    var assessmentCandidate = new AssessmentCandidate
                    {
                        Id = Guid.NewGuid(),
                        AssessmentId = request.AssessmentId,
                        CandidateId = candidateId,
                        AssignedDate = DateTime.UtcNow,
                        Status = AssessmentCandidateStatus.Assigned
                    };

                    await _context.AssessmentCandidates.AddAsync(assessmentCandidate, cancellationToken);
                    assignedCount++;
                }

                await _context.SaveChangesAsync(cancellationToken);

                return new AssignCandidatesCommandResult
                {
                    IsSuccess = true,
                    AssignedCount = assignedCount
                };
            }
            catch (Exception ex)
            {
                return new AssignCandidatesCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
