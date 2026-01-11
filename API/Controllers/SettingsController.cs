using Application.Configurations.Commands.UpdateSystemSettings;
using Application.Configurations.Queries.GetSystemSettings;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Domain.Common.Constants;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Management")]
    [Authorize(Roles = Roles.ADMIN)]
    [ApiController]
    [Route("api/[controller]")]
    public class SettingsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public SettingsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("GetSystemSettings")]
        public async Task<IActionResult> GetSystemSettings()
        {
            var result = await _mediator.Send(new GetSystemSettingsQuery());
            return Ok(result);
        }

        [HttpPut("UpdateSystemSettings")]
        public async Task<IActionResult> UpdateSystemSettings([FromBody] UpdateSystemSettingsCommand command)
        {
            var result = await _mediator.Send(command);
            return Ok(result);
        }
    }
}
