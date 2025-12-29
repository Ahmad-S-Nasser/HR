using Application.Dashboard.Queries.GetDashboard;
using Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly IMediator _mediator;

        public DashboardController(IMediator mediator)
        {
            this._mediator = mediator;
        }

        [HttpGet("GetDashboard")]
        public async Task<ActionResult<GetDashboardQueryResult>> GetDashboard([FromQuery] GetDashboardQuery query)
        {
          return await this.HandleCommandResult(_mediator.Send(query));
        }
    }
}
