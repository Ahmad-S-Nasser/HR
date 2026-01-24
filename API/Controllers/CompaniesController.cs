using Application.Companies.Commands.CreateCompany;
using Application.Companies.Commands.DeleteCompany;
using Application.Companies.Commands.InviteUser;
using Application.Companies.Commands.UpdateCompany;
using Application.Companies.Queries.GetCompanies;
using Application.Companies.Queries.GetCompany;
using Application.Companies.Queries.GetCompanyUsers;
using Application.Utilities.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiExplorerSettings(GroupName = "Entity")]
[Route("api/[controller]")]
[ApiController]
[Authorize]
public class CompaniesController : ControllerBase
{
    private readonly IMediator _mediator;

    public CompaniesController(IMediator mediator)
    {
        this._mediator = mediator;
    }

    [HttpGet("{id}")]
    [Authorize]
    public async Task<ActionResult<BaseQueryResult<CompanyDto>>> Get([FromRoute] Guid id)
    {
        return await _mediator.Send(new GetCompanyQuery { Id = id });
    }

    [HttpGet("GetCompany")]
    [Authorize]
    public async Task<ActionResult<BaseQueryResult<CompanyDto>>> GetCompany([FromQuery] Guid? id)
    {
        return await _mediator.Send(new GetCompanyQuery { Id = id });
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<BaseQueryResult<BasePaginatedList<CompanyListItemDto>>>> GetAll([FromQuery] GetCompaniesQuery query)
    {
        return await _mediator.Send(query);
    }

    [HttpPost("UpdateCompany")]
    [HttpPut("UpdateCompany")]
    public async Task<ActionResult<UpdateCompanyCommandResult>> Update([FromForm] UpdateCompanyCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpPost("CreateCompany")]
    public async Task<ActionResult<CreateCompanyCommandResult>> Create([FromForm] CreateCompanyCommand command)
    {
        return await _mediator.Send(command);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<DeleteCompanyCommandResult>> Delete(Guid id)
    {
        return await _mediator.Send(new DeleteCompanyCommand { Id = id });
    }

    [HttpGet("users")]
    public async Task<ActionResult<BaseQueryResult<List<CompanyUserDto>>>> GetCompanyUsers([FromQuery] GetCompanyUsersQuery query)
    {
        return await _mediator.Send(query);
    }

    [HttpPost("users/invite")]
    public async Task<ActionResult<InviteUserCommandResult>> InviteUser([FromBody] InviteUserCommand command)
    {
        return await _mediator.Send(command);
    }
}
