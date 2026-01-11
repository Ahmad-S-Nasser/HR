using Application.Insights.Queries.GetDashboardInsights;
using Application.Utilities.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace API.Controllers;

[ApiExplorerSettings(GroupName = "Intelligence")]
[Route("api/[controller]")]
[ApiController]
//[Authorize(Roles = "Admin,HR")] // Uncomment when ready
public class InsightsController : ControllerBase
{
    private readonly IMediator _mediator;

    public InsightsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<BaseQueryResult<DashboardInsightsDto>>> GetInsights([FromQuery] GetDashboardInsightsQuery query)
    {
        return await _mediator.Send(query);
    }
}
