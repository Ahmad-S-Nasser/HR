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
    [ApiExplorerSettings(GroupName = "Applicants")]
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
        [AllowAnonymous]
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
        [AllowAnonymous]
        public async Task<ActionResult<BaseQueryResult<CandidateDetailDto>>> GetCandidateDetails(Guid id)
        {
            var query = new GetCandidateDetailQuery(id);
            return await this.HandleCommandResult(_mediator.Send(query));
        }

        [HttpPost("UploadCv")]
        [Authorize]
        public async Task<ActionResult<Application.Candidates.Commands.UploadCv.UploadCvCommandResult>> UploadCv([FromForm] Application.Candidates.Commands.UploadCv.UploadCvCommand command)
        {
             return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpGet("DownloadCv")]
        [AllowAnonymous]
        public async Task<ActionResult<Application.Candidates.Queries.DownloadCv.DownloadCvQueryResult>> DownloadCv()
        {
             return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Queries.DownloadCv.DownloadCvQuery()));
        }

        [HttpGet("{id}/DownloadCv")]
        [AllowAnonymous]
        public async Task<ActionResult<Application.Candidates.Queries.DownloadCv.DownloadCvQueryResult>> DownloadCandidateCv(Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Queries.DownloadCv.DownloadCvQuery(id)));
        }

        [HttpGet("Profile")]
        public async Task<ActionResult<Application.Candidates.Queries.GetProfile.GetCandidateProfileQueryResult>> GetProfile()
        {
            return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Queries.GetProfile.GetCandidateProfileQuery()));
        }

        [HttpPut("UpdateProfile")]
        public async Task<ActionResult<Application.Candidates.Commands.UpdateProfile.UpdateCandidateProfileCommandResult>> UpdateProfile([FromBody] Application.Candidates.Commands.UpdateProfile.UpdateCandidateProfileCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        // --- Experience ---
        [HttpPost("Experience")]
        public async Task<ActionResult<Application.Candidates.Commands.Experience.AddExperienceCommandResult>> AddExperience([FromBody] Application.Candidates.Commands.Experience.AddExperienceCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("Experience")]
        public async Task<ActionResult<Application.Candidates.Commands.Experience.UpdateExperienceCommandResult>> UpdateExperience([FromBody] Application.Candidates.Commands.Experience.UpdateExperienceCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("Experience/{id}")]
        public async Task<ActionResult<Application.Candidates.Commands.Experience.DeleteExperienceCommandResult>> DeleteExperience(Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Commands.Experience.DeleteExperienceCommand { Id = id }));
        }

        // --- Education ---
        [HttpPost("Education")]
        public async Task<ActionResult<Application.Candidates.Commands.Education.AddEducationCommandResult>> AddEducation([FromBody] Application.Candidates.Commands.Education.AddEducationCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("Education")]
        public async Task<ActionResult<Application.Candidates.Commands.Education.UpdateEducationCommandResult>> UpdateEducation([FromBody] Application.Candidates.Commands.Education.UpdateEducationCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("Education/{id}")]
        public async Task<ActionResult<Application.Candidates.Commands.Education.DeleteEducationCommandResult>> DeleteEducation(Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Commands.Education.DeleteEducationCommand { Id = id }));
        }

        // --- Skills ---
        [HttpPost("Skill")]
        public async Task<ActionResult<Application.Candidates.Commands.Skills.AddSkillCommandResult>> AddSkill([FromBody] Application.Candidates.Commands.Skills.AddSkillCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("Skill")]
        public async Task<ActionResult<Application.Candidates.Commands.Skills.UpdateSkillCommandResult>> UpdateSkill([FromBody] Application.Candidates.Commands.Skills.UpdateSkillCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("Skill/{id}")]
        public async Task<ActionResult<Application.Candidates.Commands.Skills.DeleteSkillCommandResult>> DeleteSkill(Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Commands.Skills.DeleteSkillCommand { Id = id }));
        }

        // --- Certificates ---
        [HttpPost("Certificate")]
        public async Task<ActionResult<Application.Candidates.Commands.Certificates.AddCertificateCommandResult>> AddCertificate([FromBody] Application.Candidates.Commands.Certificates.AddCertificateCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpPut("Certificate")]
        public async Task<ActionResult<Application.Candidates.Commands.Certificates.UpdateCertificateCommandResult>> UpdateCertificate([FromBody] Application.Candidates.Commands.Certificates.UpdateCertificateCommand command)
        {
            return await this.HandleCommandResult(_mediator.Send(command));
        }

        [HttpDelete("Certificate/{id}")]
        public async Task<ActionResult<Application.Candidates.Commands.Certificates.DeleteCertificateCommandResult>> DeleteCertificate(Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new Application.Candidates.Commands.Certificates.DeleteCertificateCommand { Id = id }));
        }

    }
}
