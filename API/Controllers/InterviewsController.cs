using Application.Interviews.Commands.CreateInterview;
using Application.Interviews.Commands.UpdateInterview;
using Application.Interviews.Commands.GenerateInterviewQuestions;
using Application.Interviews.Commands.RespondToInvitation;
using Application.Interviews.Commands.StartInterview;
using Application.Interviews.Commands.CompleteInterview;
using Application.Interviews.Commands.ScheduleInterview;
using Application.Interviews.Queries.GetInterview;
using Application.Interviews.Queries.GetInterviews;
using Application.Interviews.Queries.GetMyInterviews;
using Application.Utilities.Models;
using Common;
using Domain.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Assessment")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class InterviewsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public InterviewsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("CreateInterview")]
        public async Task<ActionResult<CreateInterviewCommandResult>> CreateInterview([FromForm] CreateInterviewCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPost("ScheduleInterview")]
        public async Task<ActionResult<ScheduleInterviewCommandResult>> ScheduleInterview([FromBody] ScheduleInterviewCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("UpdateInterview")]
        public async Task<ActionResult<UpdateInterviewCommandResult>> UpdateInterview([FromForm] UpdateInterviewCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpGet("GetInterviews")]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<Application.Interviews.Queries.GetInterviews.InterviewListVM>>>> GetInterviews([FromQuery] GetInterviewsQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpGet("GetInterview")]
        public async Task<ActionResult<BaseQueryResult<InterviewVM>>> GetInterview([FromQuery] Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new GetInterviewQuery { Id = id }));
        }

        [HttpPost("GenerateInterviewQuestions")]
        public async Task<ActionResult<GenerateInterviewQuestionsCommandResult>> GenerateInterviewQuestions([FromBody] GenerateInterviewQuestionsCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        // ============ Candidate-Specific Endpoints ============

        [HttpGet("GetMyInterviews")]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<Application.Interviews.Queries.GetMyInterviews.InterviewListVM>>>> GetMyInterviews([FromQuery] GetMyInterviewsQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpPost("RespondToInvitation")]
        public async Task<ActionResult<BaseCommandResult>> RespondToInvitation([FromBody] RespondToInvitationCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPost("StartInterview")]
        public async Task<ActionResult<BaseCommandResult>> StartInterview([FromBody] StartInterviewCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPost("CompleteInterview")]
        public async Task<ActionResult<BaseCommandResult>> CompleteInterview([FromBody] CompleteInterviewCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }
    }
}
