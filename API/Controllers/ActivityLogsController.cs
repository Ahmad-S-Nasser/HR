using Application.ActivityLogs.Queries.GetActivityLogs;
using Application.ActivityLogs.Queries.GetActivityLogStats;
using Application.Utilities.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace API.Controllers;

[Route("api/[controller]")]
[ApiController]
//[Authorize(Roles = "Admin,HR")] // Uncomment when roles are set up
public class ActivityLogsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ActivityLogsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<BaseQueryResult<BasePaginatedList<ActivityLogDto>>>> GetLogs([FromQuery] GetActivityLogsQuery query)
    {
        return await _mediator.Send(query);
    }

    [HttpGet("stats")]
    public async Task<ActionResult<BaseQueryResult<ActivityLogStatsDto>>> GetStats([FromQuery] GetActivityLogStatsQuery query)
    {
        return await _mediator.Send(query);
    }
}
