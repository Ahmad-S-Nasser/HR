using Application.Candidates.Queries;
using Application.Utilities.Models;
using Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using System.Security.Claims;
using Application.Services.UserService;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "AI")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CandidatesController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IUserService _userService;

        public CandidatesController(IMediator mediator,IUserService userService)
        {
            this._mediator = mediator;
            this._userService = userService;
        }

        [HttpGet("GetCandidates")]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<CandidateDto>>>> GetCandidates([FromQuery]GetCandidatesQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpGet("GetJobTitleStats")]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<JobTitleStatsDto>>>> GetJobTitleStats([FromQuery] GetJobTitleStatsQuery query)
        {
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpGet("MyAnalysis")]
        [Authorize]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>>> GetMyAnalysis([FromQuery] Guid? jobId, [FromQuery] bool? excludeApplied, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            // Get current user ID
            var user = await _userService.GetCurrentUserAsync();
           

            
            var query = new GetMyCandidateAnalysisQuery(jobId, user.Id, excludeApplied)
            {
                PageNumber = pageNumber,
                PageSize = pageSize
            };
            
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpGet("{id}/details")]
        public async Task<ActionResult<BaseQueryResult<CandidateDetailDto>>> GetCandidateDetails(Guid id)
        {
            var query = new GetCandidateDetailQuery(id);
            return await this.HandleCommandResult(_mediator.Send(query));
        }

    }
}
