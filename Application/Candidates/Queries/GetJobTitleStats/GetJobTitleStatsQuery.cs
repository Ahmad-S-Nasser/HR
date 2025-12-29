using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Candidates.Queries
{
    public record JobTitleStatsDto
    {
        public string JobTitle { get; set; }
        public int CandidatesCount { get; set; }
        public string FileName { get; set; }
        public string? Date
        {
            get
            {
                return FileName?.Split('T')[0];
            }
        }
    }

    public record GetJobTitleStatsQuery :BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<JobTitleStatsDto>>>;

    public class GetJobTitleStatsHandler : IRequestHandler<GetJobTitleStatsQuery, BaseQueryResult<BasePaginatedList<JobTitleStatsDto>>>
    {
        private readonly ApplicationDbContext _context;
        public GetJobTitleStatsHandler(ApplicationDbContext context) => _context = context;

        public async Task<BaseQueryResult<BasePaginatedList<JobTitleStatsDto>>> Handle(GetJobTitleStatsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var jobTitleStats = await _context.Candidates
                    .Include(c => c.CandidateCv)
                    .GroupBy(c => c.CandidateCv.JobTitle)
                    .Select(g => new
                    {
                        JobTitle = g.Key,
                        FileName = g
                            .OrderByDescending(x => x.CandidateCv.FileName)
                            .FirstOrDefault().CandidateCv.FileName, // no ?. here
                        CandidatesCount = g.Count()
                    })
                    .ToListAsync(cancellationToken);

                // Now project to DTO in memory with null safety
                var resultList = await jobTitleStats.Select(j => new JobTitleStatsDto
                {
                    JobTitle = j.JobTitle,
                    FileName = j.FileName,
                    CandidatesCount = j.CandidatesCount
                }).ToList().ToPaginatedListAsync(request.PageNumber,request.PageSize);


                return new BaseQueryResult<BasePaginatedList<JobTitleStatsDto>>
                {
                    IsSuccess = true,
                    Data = resultList
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<JobTitleStatsDto>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }
        }
    }
}
