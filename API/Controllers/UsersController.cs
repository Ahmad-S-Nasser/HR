using Application.Common.User.Commands.ChangePassword;
using Application.Common.User.Commands.ForgotPassword;
using Application.Common.User.Commands.ForgotPasswordConfirmation;
using Application.Common.User.Commands.Login;
using Application.Common.User.Commands.Logout;
using Application.Common.User.Commands.Register;
using Application.Common.User.Commands.UpdateUser;
using Application.Common.User.Queries.GetUserInfo;
using Application.Common.User.Commands.DeactivateUser;
using Application.Common.User.Commands.DeleteUser;
using Application.Common.User.Queries.ExportUserData;
using Application.Utilities.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiExplorerSettings(GroupName = "Identity")]
[Route("api/[controller]")]
[ApiController]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;

    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("Login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginCommandResult>> Login([FromBody] LoginCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPost("Register")]
    [AllowAnonymous]
    public async Task<ActionResult<RegisterCommandResult>> Register([FromBody] RegisterCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPost("Logout")]
    public async Task<ActionResult<LogoutCommandResult>> Logout([FromBody] LogoutCommand command)
    {
        return await _mediator.Send(command);
    }   

    [HttpPost("ChangePassword")]
    public async Task<ActionResult<ChangePasswordCommandResult>> ChangePassword([FromBody] ChangePasswordCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPost("ForgotPassword")]
    [AllowAnonymous]
    public async Task<ActionResult<ForgotPasswordCommandResult>> ForgotPassword([FromBody] ForgotPasswordCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPost("ConfirmForgotPassword")]
    [AllowAnonymous]
    public async Task<ActionResult<ForgotPasswordConfirmationCommandResult>> ConfirmForgotPassword([FromBody] ForgotPasswordConfirmationCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPut("UpdateUser")]
    public async Task<ActionResult<UpdateUserCommandResult>> UpdateUser([FromBody] UpdateUserCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpGet("GetUserInfo")]
    public async Task<ActionResult<GetUserInfoQueryResult>> GetUserInfo([FromQuery] GetUserInfoQuery query)
    {
        return await _mediator.Send(query);
    }

    [HttpPost("LogoutAllDevices")]
    public async Task<ActionResult<LogoutAllDevicesCommandResult>> LogoutAllDevices([FromBody] LogoutAllDevicesCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPost("DeactivateUser")]
    public async Task<ActionResult<DeactivateUserCommandResult>> DeactivateUser([FromBody] DeactivateUserCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpDelete("DeleteUser")]
    public async Task<ActionResult<DeleteUserCommandResult>> DeleteUser([FromQuery] string userId)
    {
        return await _mediator.Send(new DeleteUserCommand { UserId = userId });
    }

    [HttpGet("ExportUserData")]
    public async Task<ActionResult<ExportUserDataQueryResult>> ExportUserData([FromQuery] ExportFormat format = ExportFormat.Json)
    {
        var result = await _mediator.Send(new ExportUserDataQuery(format));
        if (result.IsSuccess && format != ExportFormat.Json && result.FileData != null)
        {
            return File(result.FileData, result.ContentType, result.FileName);
        }
        return result;
    }

    [HttpPost("UploadProfileImage")]
    public async Task<ActionResult<Application.Common.User.Commands.UploadProfileImage.UploadProfileImageCommandResult>> UploadProfileImage([FromForm] Application.Common.User.Commands.UploadProfileImage.UploadProfileImageCommand command)
    {
        return await _mediator.Send(command);
    }
}
