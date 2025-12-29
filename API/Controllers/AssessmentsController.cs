using Application.Assessments.Commands.AddQuestion;
using Application.Assessments.Commands.ChangeAssessmentStatus;
using Application.Assessments.Commands.CreateAssessment;
using Application.Assessments.Commands.DeleteAssessment;
using Application.Assessments.Commands.GenerateAIQuestions;
using Application.Assessments.Commands.UpdateAssessment;
using Application.Assessments.Queries.GetAssessment;
using Application.Assessments.Queries.GetAssessments;
using Application.Assessments.Queries.GetAssignedCandidates;
using Application.Assessments.Commands.AssignCandidates;
using Application.Assessments.Commands.UnassignCandidate;
using Application.Assessments.Commands.UpdateQuestion;
using Application.Assessments.Commands.DeleteQuestion;
using Common;
using Application.Utilities.Models;
using Domain.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Assessments")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AssessmentsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AssessmentsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // Assessment CRUD

        [HttpPost("CreateAssessment")]
        public async Task<ActionResult<CreateAssessmentCommandResult>> CreateAssessment([FromBody] CreateAssessmentCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpGet("GetAssessments")]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<AssessmentListVM>>>> GetAssessments([FromQuery] GetAssessmentsQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpGet("GetAssessment")]
        public async Task<ActionResult<BaseQueryResult<AssessmentVM>>> GetAssessment([FromQuery] Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new GetAssessmentQuery { Id = id }));
        }

        [HttpPut("UpdateAssessment")]
        public async Task<ActionResult<UpdateAssessmentCommandResult>> UpdateAssessment([FromBody] UpdateAssessmentCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("ChangeAssessmentStatus")]
        public async Task<ActionResult<ChangeAssessmentStatusCommandResult>> ChangeAssessmentStatus([FromBody] ChangeAssessmentStatusCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("DeleteAssessment")]
        public async Task<ActionResult<DeleteAssessmentCommandResult>> DeleteAssessment([FromQuery] Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new DeleteAssessmentCommand { Id = id }));
        }

        // Question Management

        [HttpPost("AddQuestion")]
        public async Task<ActionResult<AddQuestionCommandResult>> AddQuestion([FromBody] AddQuestionCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("UpdateQuestion")]
        public async Task<ActionResult<UpdateQuestionCommandResult>> UpdateQuestion([FromBody] UpdateQuestionCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("DeleteQuestion")]
        public async Task<ActionResult<DeleteQuestionCommandResult>> DeleteQuestion([FromQuery] Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new DeleteQuestionCommand { Id = id }));
        }

        // AI Generation

        [HttpPost("GenerateAIQuestions")]
        public async Task<ActionResult<GenerateAIQuestionsCommandResult>> GenerateAIQuestions([FromBody] GenerateAIQuestionsCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        // Candidate Assignment

        [HttpPost("AssignCandidates")]
        public async Task<ActionResult<AssignCandidatesCommandResult>> AssignCandidates([FromBody] AssignCandidatesCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("UnassignCandidate")]
        public async Task<ActionResult<UnassignCandidateCommandResult>> UnassignCandidate([FromQuery] Guid assessmentId, [FromQuery] Guid candidateId)
        {
            return await this.HandleCommandResult(_mediator.Send(new UnassignCandidateCommand 
            { 
                AssessmentId = assessmentId, 
                CandidateId = candidateId 
            }));
        }

        [HttpGet("GetAssignedCandidates")]
        public async Task<ActionResult<BaseQueryResult<List<CandidateAssignmentVM>>>> GetAssignedCandidates([FromQuery] Guid assessmentId)
        {
            return await this.HandleCommandResult(_mediator.Send(new GetAssignedCandidatesQuery { AssessmentId = assessmentId }));
        }
    }
}
