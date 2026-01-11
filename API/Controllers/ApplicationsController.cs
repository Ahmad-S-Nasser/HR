using Application.Applications.Commands.CreateApplication;
using Application.Applications.Queries.GetMyApplications;
using Application.Utilities.Models;
using Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Applicants")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ApplicationsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ApplicationsController(IMediator mediator)
        {
            this._mediator = mediator;
        }

        [HttpPost("Apply")]
        public async Task<ActionResult<CreateApplicationCommandResult>> Apply([FromBody] CreateApplicationCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpGet("MyApplications")]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<MyApplicationVM>>>> GetMyApplications([FromQuery] GetMyApplicationsQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }
    }
}
