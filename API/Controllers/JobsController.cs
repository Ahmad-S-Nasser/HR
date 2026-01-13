using Application.Jobs.Commands.ChangeJobStatus;
using Application.Jobs.Commands.CreateJob;
using Application.Jobs.Commands.DeleteJob;
using Application.Jobs.Commands.UpdateJob;
using Application.Jobs.Queries.GetJob;
using Application.Jobs.Queries.GetJobs;
using Common;
using Domain.Common.Constants;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Application.Utilities.Models;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Entity")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class JobsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public JobsController(IMediator mediator)
        {
            this._mediator = mediator;
        }

        /// <summary>
        /// Create a new job.
        /// </summary>
        /// <param name="command">The job creation command.</param>
        /// <returns>Result of job creation.</returns>
        [HttpPost("CreateJob")]
        [Authorize(Roles = $"{Roles.ADMIN},{Roles.HR}")]
        public async Task<ActionResult<CreateJobCommandResult>> CreateJob([FromBody] CreateJobCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        /// <summary>
        /// Update an existing job.
        /// </summary>
        /// <param name="command">The job update command.</param>
        /// <returns>Result of job update.</returns>
        [HttpPut("UpdateJob")]
        [Authorize(Roles = $"{Roles.ADMIN},{Roles.HR}")]
        public async Task<ActionResult<UpdateJobCommandResult>> UpdateJob([FromBody] UpdateJobCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        /// <summary>
        /// Change the status of a job (e.g., Active/Inactive).
        /// </summary>
        /// <param name="command">The change job status command.</param>
        /// <returns>Result of status change.</returns>
        [HttpPatch("ChangeJobStatus")]
        [Authorize(Roles = $"{Roles.ADMIN},{Roles.HR}")]
        public async Task<ActionResult<ChangeJobStatusCommandResult>> ChangeJobStatus([FromBody] ChangeJobStatusCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        /// <summary>
        /// Delete a job by ID.
        /// </summary>
        /// <param name="command">The delete job command.</param>
        /// <returns>Result of job deletion.</returns>
        [HttpDelete("DeleteJob")]
        [Authorize(Roles = $"{Roles.ADMIN},{Roles.HR}")]
        public async Task<ActionResult<DeleteJobCommandResult>> DeleteJob([FromBody] DeleteJobCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        /// <summary>
        /// Get details of a specific job by ID.
        /// </summary>
        /// <param name="query">The job ID.</param>
        /// <returns>Job details.</returns>
        [HttpGet("GetJob")]
        [Authorize]
        public async Task<ActionResult<BaseQueryResult<JobVM>>> GetJob([FromQuery]GetJobQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        /// <summary>
        /// Get a paginated list of jobs.
        /// </summary>
        /// <param name="query">The jobs query (paging, filters).</param>
        /// <returns>List of jobs.</returns>
        [HttpPost("GetJobs")]
        [AllowAnonymous]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<JobListVM>>>> GetJobs([FromBody] GetJobsQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }
    }
}
