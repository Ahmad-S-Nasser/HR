using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using System.IdentityModel.Tokens.Jwt;

namespace Application.Candidates.Commands.Education
{
    // --- ADD ---
    public record AddEducationCommandResult : BaseCommandResult { public Guid Id { get; set; } }
    public record AddEducationCommand : IRequest<AddEducationCommandResult>
    {
        public string Institution { get; set; }
        public string Degree { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
        public string? Gpa { get; set; }
    }

    public class AddEducationCommandHandler : IRequestHandler<AddEducationCommand, AddEducationCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AddEducationCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<AddEducationCommandResult> Handle(AddEducationCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new AddEducationCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var candidate = await _context.Candidates.FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);
            if (candidate == null) return new AddEducationCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound };

            var education = new CandidateEducation
            {
                Id = Guid.NewGuid(),
                CandidateId = candidate.Id,
                Institution = request.Institution,
                Degree = request.Degree,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Location = request.Location,
                Gpa = request.Gpa
            };

            _context.CandidateEducations.Add(education);
            await _context.SaveChangesAsync(cancellationToken);

            return new AddEducationCommandResult { IsSuccess = true, Id = education.Id };
        }
    }

    // --- UPDATE ---
    public record UpdateEducationCommandResult : BaseCommandResult { }
    public record UpdateEducationCommand : IRequest<UpdateEducationCommandResult>
    {
        public Guid Id { get; set; }
        public string Institution { get; set; }
        public string Degree { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
        public string? Gpa { get; set; }
    }

    public class UpdateEducationCommandHandler : IRequestHandler<UpdateEducationCommand, UpdateEducationCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UpdateEducationCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<UpdateEducationCommandResult> Handle(UpdateEducationCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new UpdateEducationCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var education = await _context.CandidateEducations
                .Include(e => e.Candidate)
                .FirstOrDefaultAsync(e => e.Id == request.Id && e.Candidate.UserId == userId, cancellationToken);
            
            if (education == null) return new UpdateEducationCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            education.Institution = request.Institution;
            education.Degree = request.Degree;
            education.StartDate = request.StartDate;
            education.EndDate = request.EndDate;
            education.Location = request.Location;
            education.Gpa = request.Gpa;

            await _context.SaveChangesAsync(cancellationToken);
            return new UpdateEducationCommandResult { IsSuccess = true };
        }
    }

    // --- DELETE ---
    public record DeleteEducationCommandResult : BaseCommandResult { }
    public record DeleteEducationCommand : IRequest<DeleteEducationCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class DeleteEducationCommandHandler : IRequestHandler<DeleteEducationCommand, DeleteEducationCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DeleteEducationCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<DeleteEducationCommandResult> Handle(DeleteEducationCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new DeleteEducationCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var education = await _context.CandidateEducations
                .Include(e => e.Candidate)
                .FirstOrDefaultAsync(e => e.Id == request.Id && e.Candidate.UserId == userId, cancellationToken);

            if (education == null) return new DeleteEducationCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            _context.CandidateEducations.Remove(education);
            await _context.SaveChangesAsync(cancellationToken);

            return new DeleteEducationCommandResult { IsSuccess = true };
        }
    }
}
