using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using System.IdentityModel.Tokens.Jwt;

namespace Application.Candidates.Commands.Skills
{
    // --- ADD ---
    public record AddSkillCommandResult : BaseCommandResult { public Guid Id { get; set; } }
    public record AddSkillCommand : IRequest<AddSkillCommandResult>
    {
        public string Name { get; set; }
        public int Level { get; set; }
        public string Category { get; set; }
    }

    public class AddSkillCommandHandler : IRequestHandler<AddSkillCommand, AddSkillCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AddSkillCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<AddSkillCommandResult> Handle(AddSkillCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new AddSkillCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var candidate = await _context.Candidates.FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);
            if (candidate == null) return new AddSkillCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound };

            if (request.Level < 0 || request.Level > 100)
            {
                return new AddSkillCommandResult 
                { 
                    IsSuccess = false, 
                    ErrorCode = Domain.Common.ErrorCode.Error, 
                    Errors = new List<string> { "Skill level must be between 0 and 100." } 
                };
            }

            var skill = new CandidateSkill
            {
                Id = Guid.NewGuid(),
                CandidateId = candidate.Id,
                Name = request.Name,
                Level = request.Level,
                Category = request.Category
            };

            _context.CandidateSkills.Add(skill);
            await _context.SaveChangesAsync(cancellationToken);

            return new AddSkillCommandResult { IsSuccess = true, Id = skill.Id };
        }
    }

    // --- UPDATE ---
    public record UpdateSkillCommandResult : BaseCommandResult { }
    public record UpdateSkillCommand : IRequest<UpdateSkillCommandResult>
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public int Level { get; set; }
        public string Category { get; set; }
    }

    public class UpdateSkillCommandHandler : IRequestHandler<UpdateSkillCommand, UpdateSkillCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UpdateSkillCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<UpdateSkillCommandResult> Handle(UpdateSkillCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new UpdateSkillCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var skill = await _context.CandidateSkills
                .Include(s => s.Candidate)
                .FirstOrDefaultAsync(s => s.Id == request.Id && s.Candidate.UserId == userId, cancellationToken);
            
            if (skill == null) return new UpdateSkillCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            if (request.Level < 0 || request.Level > 100)
            {
                return new UpdateSkillCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { "Skill level must be between 0 and 100." }
                };
            }

            skill.Name = request.Name;
            skill.Level = request.Level;
            skill.Category = request.Category;

            await _context.SaveChangesAsync(cancellationToken);
            return new UpdateSkillCommandResult { IsSuccess = true };
        }
    }

    // --- DELETE ---
    public record DeleteSkillCommandResult : BaseCommandResult { }
    public record DeleteSkillCommand : IRequest<DeleteSkillCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class DeleteSkillCommandHandler : IRequestHandler<DeleteSkillCommand, DeleteSkillCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DeleteSkillCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<DeleteSkillCommandResult> Handle(DeleteSkillCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new DeleteSkillCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var skill = await _context.CandidateSkills
                .Include(s => s.Candidate)
                .FirstOrDefaultAsync(s => s.Id == request.Id && s.Candidate.UserId == userId, cancellationToken);

            if (skill == null) return new DeleteSkillCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            _context.CandidateSkills.Remove(skill);
            await _context.SaveChangesAsync(cancellationToken);

            return new DeleteSkillCommandResult { IsSuccess = true };
        }
    }
}
