using Application.AI.Commands.StartRankProcess;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Common;
using Application.AI.Queries.GetRankStatus;
using Application.AI.Commands.DownloadRankResult;
using Application.Utilities.Models;
using Microsoft.AspNetCore.Authorization;
using Application.AI.Commands.GenerateJobDescription;
using Application.AI.Commands.ProcessEmails;
using Application.AI.Commands.GetJobResults;


namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Intelligence")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AIController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AIController(IMediator mediator)
        {
            this._mediator = mediator;
        }

        [HttpPost("StartRankProcess")]
        public async Task<ActionResult<StartRankProcessCommandResult>> StartRankProcess([FromBody] StartRankProcessCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }
        
       
        [HttpGet("SaveRankResult")]
        public async Task<ActionResult<BaseCommandResult>> GetRankResult([FromQuery] DownloadRankResultCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }


        [HttpGet("GetRankStatus")]
        public async Task<ActionResult<GetRankStatusQueryResult>> GetRankStatus([FromQuery] GetRankStatusQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpPost("GenerateJobDescription")]
        public async Task<ActionResult<GenerateJobDescriptionCommandResult>> GenerateJobDescription([FromBody] GenerateJobDescriptionCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPost("ProcessEmails")]
        public async Task<ActionResult<ProcessEmailsCommandResult>> ProcessEmails([FromBody] ProcessEmailsCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpGet("GetJobResults")]
        public async Task<ActionResult<GetJobResultsCommandResult>> GetJobResults([FromQuery] GetJobResultsCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }
    }
}
