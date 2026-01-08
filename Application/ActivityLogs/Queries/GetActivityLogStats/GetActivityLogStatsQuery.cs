using Application.Utilities.Models;
using Domain.Common;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.ActivityLogs.Queries.GetActivityLogStats
{
    public class GetActivityLogStatsQuery : IRequest<BaseQueryResult<ActivityLogStatsDto>>
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
    }

    public class GetActivityLogStatsQueryHandler : IRequestHandler<GetActivityLogStatsQuery, BaseQueryResult<ActivityLogStatsDto>>
    {
        private readonly ApplicationDbContext _context;

        public GetActivityLogStatsQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<ActivityLogStatsDto>> Handle(GetActivityLogStatsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.ActivityLogs.AsNoTracking().AsQueryable();

            if (request.StartDate.HasValue)
            {
                query = query.Where(l => l.Timestamp >= request.StartDate.Value);
            }

            if (request.EndDate.HasValue)
            {
                query = query.Where(l => l.Timestamp <= request.EndDate.Value);
            }

            var today = DateTime.UtcNow.Date;
            
            var stats = new ActivityLogStatsDto
            {
                TotalLogs = await query.CountAsync(cancellationToken),
                TodayLogs = await query.CountAsync(l => l.Timestamp >= today, cancellationToken),
                HighSeverityLogs = await query.CountAsync(l => l.Severity == ActivityLogSeverity.High, cancellationToken),
                UniqueUsers = await query.Select(l => l.UserId).Distinct().CountAsync(cancellationToken)
            };

            return new BaseQueryResult<ActivityLogStatsDto>
            {
                IsSuccess = true,
                Data = stats
            };
        }
    }
}
