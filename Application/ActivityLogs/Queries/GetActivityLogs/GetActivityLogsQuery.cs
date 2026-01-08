using Application.Utilities.Models;
using Domain.Common;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.ActivityLogs.Queries.GetActivityLogs
{
    public class GetActivityLogsQuery : IRequest<BaseQueryResult<BasePaginatedList<ActivityLogDto>>>
    {
        public string? SearchTerm { get; set; }
        public string? UserId { get; set; }
        public string? ActionType { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 50;
    }

    public class GetActivityLogsQueryHandler : IRequestHandler<GetActivityLogsQuery, BaseQueryResult<BasePaginatedList<ActivityLogDto>>>
    {
        private readonly ApplicationDbContext _context;

        public GetActivityLogsQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<BasePaginatedList<ActivityLogDto>>> Handle(GetActivityLogsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.ActivityLogs.AsNoTracking().Include(x => x.User).AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.SearchTerm))
            {
                var term = request.SearchTerm.ToLower();
                query = query.Where(l => l.Action.ToLower().Contains(term) || 
                                       l.Details.ToLower().Contains(term) || 
                                       (l.User != null && l.User.UserName.ToLower().Contains(term)));
            }

            if (!string.IsNullOrWhiteSpace(request.UserId) && request.UserId != "all")
            {
                query = query.Where(l => l.UserId == request.UserId);
            }

            if (!string.IsNullOrWhiteSpace(request.ActionType) && request.ActionType != "all")
            {
                if (Enum.TryParse<ActivityLogActionType>(request.ActionType, true, out var actionTypeEnum))
                {
                    query = query.Where(l => l.ActionType == actionTypeEnum);
                }
            }

            if (request.StartDate.HasValue)
            {
                query = query.Where(l => l.Timestamp >= request.StartDate.Value);
            }

            if (request.EndDate.HasValue)
            {
                query = query.Where(l => l.Timestamp <= request.EndDate.Value);
            }

            query = query.OrderByDescending(l => l.Timestamp);

            var logs = query.Select(l => new ActivityLogDto
            {
                Id = l.Id,
                Action = l.Action,
                ActionType = l.ActionType.ToString(),
                UserId = l.UserId,
                UserName = l.User != null ? l.User.UserName : "System",
                Details = l.Details,
                IpAddress = l.IpAddress,
                Severity = l.Severity.ToString(),
                Timestamp = l.Timestamp,
                TimeAgo = GetTimeAgo(l.Timestamp)
            });

            var paginatedList = await BasePaginatedList<ActivityLogDto>.CreateAsync(logs, request.PageNumber, request.PageSize);

            return new BaseQueryResult<BasePaginatedList<ActivityLogDto>>
            {
                IsSuccess = true,
                Data = paginatedList
            };
        }

        private static string GetTimeAgo(DateTime timestamp)
        {
            var span = DateTime.UtcNow - timestamp;
            if (span.TotalMinutes < 1) return "Just now";
            if (span.TotalHours < 1) return $"{(int)span.TotalMinutes}m ago";
            if (span.TotalHours < 24) return $"{(int)span.TotalHours}h ago";
            return $"{(int)span.TotalDays}d ago";
        }
    }
}
