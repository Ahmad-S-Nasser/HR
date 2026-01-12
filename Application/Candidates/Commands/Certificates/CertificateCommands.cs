using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using System.IdentityModel.Tokens.Jwt;

namespace Application.Candidates.Commands.Certificates
{
    // --- ADD ---
    public record AddCertificateCommandResult : BaseCommandResult { public Guid Id { get; set; } }
    public record AddCertificateCommand : IRequest<AddCertificateCommandResult>
    {
        public string Name { get; set; }
        public string Issuer { get; set; }
        public string Date { get; set; }
        public string? CredentialId { get; set; }
        public string? Url { get; set; }
    }

    public class AddCertificateCommandHandler : IRequestHandler<AddCertificateCommand, AddCertificateCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AddCertificateCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<AddCertificateCommandResult> Handle(AddCertificateCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new AddCertificateCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var candidate = await _context.Candidates.FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);
            if (candidate == null) return new AddCertificateCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound };

            var certificate = new CandidateCertificate
            {
                Id = Guid.NewGuid(),
                CandidateId = candidate.Id,
                Name = request.Name,
                Issuer = request.Issuer,
                Date = request.Date,
                CredentialId = request.CredentialId,
                Url = request.Url
            };

            _context.CandidateCertificates.Add(certificate);
            await _context.SaveChangesAsync(cancellationToken);

            return new AddCertificateCommandResult { IsSuccess = true, Id = certificate.Id };
        }
    }

    // --- UPDATE ---
    public record UpdateCertificateCommandResult : BaseCommandResult { }
    public record UpdateCertificateCommand : IRequest<UpdateCertificateCommandResult>
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Issuer { get; set; }
        public string Date { get; set; }
        public string? CredentialId { get; set; }
        public string? Url { get; set; }
    }

    public class UpdateCertificateCommandHandler : IRequestHandler<UpdateCertificateCommand, UpdateCertificateCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UpdateCertificateCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<UpdateCertificateCommandResult> Handle(UpdateCertificateCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new UpdateCertificateCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var certificate = await _context.CandidateCertificates
                .Include(c => c.Candidate)
                .FirstOrDefaultAsync(c => c.Id == request.Id && c.Candidate.UserId == userId, cancellationToken);
            
            if (certificate == null) return new UpdateCertificateCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            certificate.Name = request.Name;
            certificate.Issuer = request.Issuer;
            certificate.Date = request.Date;
            certificate.CredentialId = request.CredentialId;
            certificate.Url = request.Url;

            await _context.SaveChangesAsync(cancellationToken);
            return new UpdateCertificateCommandResult { IsSuccess = true };
        }
    }

    // --- DELETE ---
    public record DeleteCertificateCommandResult : BaseCommandResult { }
    public record DeleteCertificateCommand : IRequest<DeleteCertificateCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class DeleteCertificateCommandHandler : IRequestHandler<DeleteCertificateCommand, DeleteCertificateCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DeleteCertificateCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<DeleteCertificateCommandResult> Handle(DeleteCertificateCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
            if (string.IsNullOrEmpty(userId)) return new DeleteCertificateCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var certificate = await _context.CandidateCertificates
                .Include(c => c.Candidate)
                .FirstOrDefaultAsync(c => c.Id == request.Id && c.Candidate.UserId == userId, cancellationToken);

            if (certificate == null) return new DeleteCertificateCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };

            _context.CandidateCertificates.Remove(certificate);
            await _context.SaveChangesAsync(cancellationToken);

            return new DeleteCertificateCommandResult { IsSuccess = true };
        }
    }
}
