using Application.Dashboard.Queries.GetDashboard;
using Application.Dashboard.Queries.GetApplicantDashboard;
using Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Management")]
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

        [HttpGet("GetApplicantDashboard")]
        public async Task<ActionResult<GetApplicantDashboardQueryResult>> GetApplicantDashboard()
        {
            return await this.HandleCommandResult(_mediator.Send(new GetApplicantDashboardQuery()));
        }
    }
}
