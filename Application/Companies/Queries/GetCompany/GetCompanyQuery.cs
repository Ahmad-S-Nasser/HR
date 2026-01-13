using AutoMapper;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using Application.Utilities.Models;

namespace Application.Companies.Queries.GetCompany;

public class CompanyDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public string Domain { get; set; }
    public string LogoUrl { get; set; }
    public string Industry { get; set; }
    public string Size { get; set; }
    public string Address { get; set; }
    public string Website { get; set; }
    public string Description { get; set; }
    public int OpenRoles { get; set; }
    public int HiredCount { get; set; }
    public double Rating { get; set; }
    public bool IsActive { get; set; }
}

public record GetCompanyQuery : IRequest<BaseQueryResult<CompanyDto>>
{
    public Guid? Id { get; set; }
}

public class GetCompanyQueryHandler : IRequestHandler<GetCompanyQuery, BaseQueryResult<CompanyDto>>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly Application.Services.UserService.IUserService _userService;
    private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

    public GetCompanyQueryHandler(Infrastructure.ApplicationDbContext context, Application.Services.UserService.IUserService userService, Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
    }

    public async Task<BaseQueryResult<CompanyDto>> Handle(GetCompanyQuery request, CancellationToken cancellationToken)
    {
        try
        {
            Guid? companyIdToFetch = request.Id;

            // If no ID provided, try to get from current user (for Company Dashboard context)
            if (companyIdToFetch == null || companyIdToFetch == Guid.Empty)
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null) 
                {
                    return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "User not found and no specific Company ID requested." } };
                }
                companyIdToFetch = user.CompanyId;
            }

            if (companyIdToFetch == null || companyIdToFetch == Guid.Empty) 
            {
                 return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "No company specified or associated with user." } };
            }

            var company = await _context.Companies.FindAsync(new object[] { companyIdToFetch }, cancellationToken);
            if (company == null)
            {
                return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "Company not found." } };
            }

            var dto = new CompanyDto
            {
                Id = company.Id,
                Name = company.Name,
                Domain = company.Domain,
                LogoUrl = company.LogoUrl,
                Industry = company.Industry,
                Size = company.Size,
                Address = company.Address,
                Website = company.Website,
                Description = company.Description,
                IsActive = company.IsActive,
                OpenRoles = _context.Job.Count(j => j.Status == Domain.Models.JobStatus.Published && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == company.Id)),
                HiredCount = _context.JobApplications.Count(a => a.Status == Domain.Models.JobApplicationStatus.Accepted && _context.Job.Any(j => j.Id == a.JobId && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == company.Id))),
                Rating = Math.Min(5.0, 3.5 + 
                        (_context.Job.Count(j => j.Status == Domain.Models.JobStatus.Published && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == company.Id)) * 0.1) +
                        (_context.JobApplications.Count(a => _context.Job.Any(j => j.Id == a.JobId && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == company.Id))) * 0.02) +
                        (_context.Interviews.Count(i => _context.Job.Any(j => j.Id == i.JobId && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == company.Id))) * 0.05)
                    )
            };

            return new BaseQueryResult<CompanyDto> { IsSuccess = true, Data = dto };
        }
        catch (Exception ex)
        {
            return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message } };
        }
    }
}
