using Application.Utilities.Extensions;
using Application.Utilities.Filter;
using Application.Utilities.Models;
using Application.Utilities.Sort;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.ManualCandidates.Queries.GetManualCandidates
{
    public record GetManualCandidatesQueryResult : BaseCommandResult
    {
        public BasePaginatedList<ManualCandidatesVM> Candidates { get;  set; }
    }

    public record GetManualCandidatesQuery : BasePaginatedQuery, IRequest<GetManualCandidatesQueryResult>
    {
        public Guid? Id { get; set; }
    }

    public record ManualCandidatesVM
    {
        public Guid Id { get; init; }
        public string Name { get; init; }
        public string JobTitle { get; init; }
        public string Description { get; init; }
        public string CVURL { get; init; }
    }

    public class GetManualCandidatesQueryHandler : IRequestHandler<GetManualCandidatesQuery, GetManualCandidatesQueryResult>
    {
        private readonly ApplicationDbContext _context;

        public GetManualCandidatesQueryHandler(ApplicationDbContext context)
        {
            this._context = context;
        }

        public async Task<GetManualCandidatesQueryResult> Handle(GetManualCandidatesQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var query = _context.ManualCandidates.AsQueryable();

                if (request.Id.HasValue)
                {
                    query = query.Where(c => c.Id == request.Id.Value);
                }
                var manualCandidates = await query
                    .Select(c => new ManualCandidatesVM
                    {
                        Id = c.Id,
                        Name = c.Name,
                        JobTitle = c.JobTitle,
                        Description = c.Description,
                        CVURL = c.CVURL
                    })
                    .Filter(request.Filters)
                    .Sort(request.Sorts)
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                return new GetManualCandidatesQueryResult
                {
                    IsSuccess = true,
                    Candidates = manualCandidates
                };

            }
            catch (Exception ex)
            {
                return new GetManualCandidatesQueryResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message },
                    ErrorCode = Domain.Common.ErrorCode.Error
                };
            }
           
        }
    }
}
