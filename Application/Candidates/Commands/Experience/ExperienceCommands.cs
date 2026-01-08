using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using System.IdentityModel.Tokens.Jwt;

namespace Application.Candidates.Commands.Experience
{
    // --- ADD ---
    public record AddExperienceCommandResult : BaseCommandResult { public Guid Id { get; set; } }
    public record AddExperienceCommand : IRequest<AddExperienceCommandResult>
    {
        public string Company { get; set; }
        public string Position { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
        public string Description { get; set; }
        public List<string> Skills { get; set; } = new();
    }

    public class AddExperienceCommandHandler : IRequestHandler<AddExperienceCommand, AddExperienceCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AddExperienceCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<AddExperienceCommandResult> Handle(AddExperienceCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new AddExperienceCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var candidate = await _context.Candidates.FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);
            if (candidate == null) return new AddExperienceCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound };

            var experience = new CandidateExperience
            {
                Id = Guid.NewGuid(),
                CandidateId = candidate.Id,
                Company = request.Company,
                Position = request.Position,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Location = request.Location,
                Description = request.Description,
                Skills = request.Skills
            };

            _context.CandidateExperiences.Add(experience);
            await _context.SaveChangesAsync(cancellationToken);

            return new AddExperienceCommandResult { IsSuccess = true, Id = experience.Id };
        }
    }

    // --- UPDATE ---
    public record UpdateExperienceCommandResult : BaseCommandResult { }
    public record UpdateExperienceCommand : IRequest<UpdateExperienceCommandResult>
    {
        public Guid Id { get; set; }
        public string Company { get; set; }
        public string Position { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
        public string Description { get; set; }
        public List<string> Skills { get; set; } = new();
    }

    public class UpdateExperienceCommandHandler : IRequestHandler<UpdateExperienceCommand, UpdateExperienceCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UpdateExperienceCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<UpdateExperienceCommandResult> Handle(UpdateExperienceCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new UpdateExperienceCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var experience = await _context.CandidateExperiences
                .Include(e => e.Candidate)
                .FirstOrDefaultAsync(e => e.Id == request.Id && e.Candidate.UserId == userId, cancellationToken);
            
            if (experience == null) return new UpdateExperienceCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            experience.Company = request.Company;
            experience.Position = request.Position;
            experience.StartDate = request.StartDate;
            experience.EndDate = request.EndDate;
            experience.Location = request.Location;
            experience.Description = request.Description;
            experience.Skills = request.Skills;

            await _context.SaveChangesAsync(cancellationToken);
            return new UpdateExperienceCommandResult { IsSuccess = true };
        }
    }

    // --- DELETE ---
    public record DeleteExperienceCommandResult : BaseCommandResult { }
    public record DeleteExperienceCommand : IRequest<DeleteExperienceCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class DeleteExperienceCommandHandler : IRequestHandler<DeleteExperienceCommand, DeleteExperienceCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DeleteExperienceCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<DeleteExperienceCommandResult> Handle(DeleteExperienceCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new DeleteExperienceCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var experience = await _context.CandidateExperiences
                .Include(e => e.Candidate)
                .FirstOrDefaultAsync(e => e.Id == request.Id && e.Candidate.UserId == userId, cancellationToken);

            if (experience == null) return new DeleteExperienceCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            _context.CandidateExperiences.Remove(experience);
            await _context.SaveChangesAsync(cancellationToken);

            return new DeleteExperienceCommandResult { IsSuccess = true };
        }
    }
}
