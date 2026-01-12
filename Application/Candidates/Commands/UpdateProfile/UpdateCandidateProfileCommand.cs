using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Domain.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Text.RegularExpressions;

namespace Application.Candidates.Commands.UpdateProfile
{
    public record UpdateCandidateProfileCommandResult : BaseCommandResult
    {
    }

    public record UpdateCandidateProfileCommand : IRequest<UpdateCandidateProfileCommandResult>
    {
        public string? Title { get; set; }
        public string? Summary { get; set; }
        public string? Location { get; set; }
        public string? Phone { get; set; }
        // Personal info like Name, Email are in User entity, but maybe we update them via User commands.
        // For now let's focus on Candidate specific fields + Phone which is also on User potentially.
        public string? FirstName { get; set; } 
        public string? LastName { get; set; }
        // We'll update the User.Name if provided.
    }

    public class UpdateCandidateProfileCommandHandler : IRequestHandler<UpdateCandidateProfileCommand, UpdateCandidateProfileCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly UserManager<Domain.Identity.ApplicationUser> _userManager;

        public UpdateCandidateProfileCommandHandler(
            ApplicationDbContext context,
            IHttpContextAccessor httpContextAccessor,
            UserManager<Domain.Identity.ApplicationUser> userManager)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
            _userManager = userManager;
        }

        public async Task<UpdateCandidateProfileCommandResult> Handle(UpdateCandidateProfileCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
                if (string.IsNullOrEmpty(userId))
                {
                    return new UpdateCandidateProfileCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "User not authenticated" } };
                }

                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                     return new UpdateCandidateProfileCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound, Errors = { "User not found" } };
                }

                var candidate = await _context.Candidates
                    .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

                if (candidate == null)
                {
                    // Create if not exists (lazy creation)
                    candidate = new Candidate
                    {
                        Id = Guid.NewGuid(),
                        UserId = userId,
                        Name = user.Name,
                        Email = user.Email,
                        CreatedDate = DateTime.UtcNow,
                        Match = "0%"
                    };
                    _context.Candidates.Add(candidate);
                }

                // Update Fields
                if (request.Title != null) candidate.Title = request.Title;
                if (request.Summary != null) candidate.Summary = request.Summary;
                if (request.Location != null) candidate.Location = request.Location;
                if (request.Phone != null) candidate.Phone = request.Phone;

                // Sync with User entity for common fields
                bool userUpdated = false;

                // Sync Email (if it was added to the command, but currently it's not)
                // If we want to allow updating Email via this command too:
                /*
                if (!string.IsNullOrEmpty(request.Email))
                {
                    if (await _userManager.Users.AnyAsync(x => x.Email.ToLower() == request.Email.Trim().ToLower() && userId != x.Id, cancellationToken))
                    {
                        return new UpdateCandidateProfileCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.DuplicateEmail, Errors = { "Email already in use" } };
                    }
                    user.Email = user.UserName = request.Email;
                    candidate.Email = request.Email;
                    userUpdated = true;
                }
                */

                if (request.Phone != null)
                {
                    // Basic phone validation regex
                    var phoneRegex = new Regex(@"^\+?[0-9][0-9\s.-]{8,14}$");
                    if (!phoneRegex.IsMatch(request.Phone.Trim()))
                    {
                        return new UpdateCandidateProfileCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.InvalidPhoneNumber, Errors = { "Invalid phone number format" } };
                    }

                    if (await _userManager.Users.AnyAsync(x => x.PhoneNumber == request.Phone.Trim() && userId != x.Id, cancellationToken))
                    {
                        return new UpdateCandidateProfileCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.DuplicatePhoneNumber, Errors = { "Phone number already in use" } };
                    }
                    user.PhoneNumber = request.Phone;
                    userUpdated = true;
                }

                if (request.FirstName != null || request.LastName != null)
                {
                    // Assuming Name is handled as "First Last" or simple string. 
                    // If frontend sends First/Last, we combine or update accordingly.
                    // Models say User.Name is string.
                    // Candidate.Name is string.
                    string newName = candidate.Name;
                    if (!string.IsNullOrWhiteSpace(request.FirstName) || !string.IsNullOrWhiteSpace(request.LastName))
                    {
                        var first = request.FirstName ?? ""; 
                        var last = request.LastName ?? "";
                        // Simple logic if we only have one string field
                        newName = $"{first} {last}".Trim();
                        if (string.IsNullOrWhiteSpace(newName)) newName = candidate.Name; // Fallback
                    }
                    
                    candidate.Name = newName;
                    user.Name = newName;
                    userUpdated = true;
                }
                
                if (request.Phone != null)
                {
                    user.PhoneNumber = request.Phone;
                    userUpdated = true;
                }

                await _context.SaveChangesAsync(cancellationToken);
                
                if (userUpdated)
                {
                    await _userManager.UpdateAsync(user);
                }

                return new UpdateCandidateProfileCommandResult { IsSuccess = true };
            }
            catch (Exception ex)
            {
                return new UpdateCandidateProfileCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message } };
            }
        }
    }
}
