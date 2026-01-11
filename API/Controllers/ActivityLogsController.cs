using Application.ActivityLogs.Queries.GetActivityLogs;
using Application.ActivityLogs.Queries.GetActivityLogStats;
using Application.Utilities.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace API.Controllers;

[ApiExplorerSettings(GroupName = "Management")]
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

    [HttpGet("export")]
    public async Task<IActionResult> ExportLogs([FromQuery] GetActivityLogsQuery query)
    {
        // For export, we likely want all records matching filters, not just one page
        // But for simplicity reuse the query, maybe setting PageSize to max
        query.PageSize = int.MaxValue; 
        query.PageNumber = 1;

        var result = await _mediator.Send(query);

        if (!result.IsSuccess || result.Data == null)
        {
            return BadRequest("Could not retrieve logs for export.");
        }

        var csv = new System.Text.StringBuilder();
        csv.AppendLine("Timestamp,Action,User,Details,IP Address,Severity");

        foreach (var log in result.Data.Items)
        {
            csv.AppendLine($"{log.Timestamp},{Escape(log.Action)},{Escape(log.UserName)},{Escape(log.Details)},{log.IpAddress},{log.Severity}");
        }

        var bytes = System.Text.Encoding.UTF8.GetBytes(csv.ToString());
        return File(bytes, "text/csv", $"ActivityLogs_{System.DateTime.UtcNow:yyyyMMddHHmmss}.csv");
    }

    private string Escape(string? value)
    {
        if (string.IsNullOrEmpty(value)) return "";
        if (value.Contains(",") || value.Contains("\"") || value.Contains("\n"))
        {
            return $"\"{value.Replace("\"", "\"\"")}\"";
        }
        return value;
    }
}
