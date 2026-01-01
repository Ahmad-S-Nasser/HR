using Application.Services.UserService;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Applications.Commands.CreateApplication
{
    public record CreateApplicationCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record CreateApplicationCommand : IRequest<CreateApplicationCommandResult>
    {
        public Guid JobId { get; set; }
        public string? CoverLetter { get; set; }
    }

    public class CreateApplicationCommandHandler : IRequestHandler<CreateApplicationCommand, CreateApplicationCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IUserService _userService;

        public CreateApplicationCommandHandler(ApplicationDbContext context, IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<CreateApplicationCommandResult> Handle(CreateApplicationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null)
                {
                    return new CreateApplicationCommandResult
                    {
                        IsSuccess = false,
                        Errors = { "User not found" }
                    };
                }

                var candidate = await _context.Candidates
                    .FirstOrDefaultAsync(c => c.UserId == user.Id, cancellationToken);

                if (candidate == null)
                {
                    return new CreateApplicationCommandResult
                    {
                        IsSuccess = false,
                        Errors = { "Candidate profile not found for the current user" }
                    };
                }

                // Check if already applied
                var alreadyApplied = await _context.JobApplications
                    .AnyAsync(ja => ja.JobId == request.JobId && ja.CandidateId == candidate.Id, cancellationToken);

                if (alreadyApplied)
                {
                    return new CreateApplicationCommandResult
                    {
                        IsSuccess = false,
                        Errors = { "You have already applied for this job" }
                    };
                }

                var application = new JobApplication
                {
                    JobId = request.JobId,
                    CandidateId = candidate.Id,
                    AppliedDate = DateTime.UtcNow,
                    Status = JobApplicationStatus.Applied,
                    CoverLetter = request.CoverLetter
                };

                await _context.JobApplications.AddAsync(application, cancellationToken);
                await _context.SaveChangesAsync(cancellationToken);

                return new CreateApplicationCommandResult
                {
                    IsSuccess = true,
                    Id = application.Id
                };
            }
            catch (Exception ex)
            {
                return new CreateApplicationCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
