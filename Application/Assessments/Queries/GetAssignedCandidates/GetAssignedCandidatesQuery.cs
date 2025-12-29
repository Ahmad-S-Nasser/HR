using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

namespace Application.Assessments.Queries.GetAssignedCandidates
{
    public class CandidateAssignmentVM
    {
        public Guid CandidateId { get; set; }
        public string CandidateName { get; set; }
        public DateTime AssignedDate { get; set; }
        public DateTime? CompletedDate { get; set; }
        public string Status { get; set; }
        public int? Score { get; set; }
    }

    public record GetAssignedCandidatesQuery : IRequest<BaseQueryResult<List<CandidateAssignmentVM>>>
    {
        public Guid AssessmentId { get; set; }
    }

    public class GetAssignedCandidatesQueryHandler : IRequestHandler<GetAssignedCandidatesQuery, BaseQueryResult<List<CandidateAssignmentVM>>>
    {
        private readonly ApplicationDbContext _context;

        public GetAssignedCandidatesQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<List<CandidateAssignmentVM>>> Handle(GetAssignedCandidatesQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var assignedCandidates = await _context.AssessmentCandidates
                    .Where(ac => ac.AssessmentId == request.AssessmentId)
                    .Include(ac => ac.Candidate)
                    .Select(ac => new CandidateAssignmentVM
                    {
                        CandidateId = ac.CandidateId,
                        CandidateName = ac.Candidate.Name,
                        AssignedDate = ac.AssignedDate,
                        CompletedDate = ac.CompletedDate,
                        Status = ac.Status.ToString(),
                        Score = ac.Score
                    })
                    .ToListAsync(cancellationToken);

                return new BaseQueryResult<List<CandidateAssignmentVM>>
                {
                    IsSuccess = true,
                    Data = assignedCandidates
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<List<CandidateAssignmentVM>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
