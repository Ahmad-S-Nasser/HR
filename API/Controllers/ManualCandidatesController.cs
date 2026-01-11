using Application.ManualCandidates.Commands.Create;
using Application.ManualCandidates.Queries.GetManualCandidates;
using Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Applicants")]
    [Route("api/[controller]")]
    [ApiController]
    public class ManualCandidatesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ManualCandidatesController(IMediator mediator)
        {
            this._mediator = mediator;
        }

        [HttpPost("CreateManualCandidate")]
        public async Task<ActionResult<CreateManualCandidatesCommandResult>> CreateManualCandidate([FromForm] CreateManualCandidatesCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }
        [HttpGet("GetManualCandidates")]
        [Authorize]
        public async Task<ActionResult<GetManualCandidatesQueryResult>> GetManualCandidates([FromQuery] GetManualCandidatesQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }
    }
}
