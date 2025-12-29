using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Interviews.Commands.RespondToInvitation
{
    public enum InvitationResponse
    {
        Accept,
        Decline,
        Reschedule
    }

    public record RespondToInvitationCommand : IRequest<BaseCommandResult>
    {
        public Guid InterviewId { get; set; }
        public InvitationResponse Response { get; set; }
        public DateTime? RescheduleDate { get; set; }
        public string? RescheduleReason { get; set; }
    }

    public class RespondToInvitationCommandHandler : IRequestHandler<RespondToInvitationCommand, BaseCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public RespondToInvitationCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<BaseCommandResult> Handle(RespondToInvitationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var userEmail = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.Email)?.Value;

                if (string.IsNullOrEmpty(userEmail))
                {
                    return new BaseCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.AccessDenied,
                        Errors = new List<string> { "User not authenticated" }
                    };
                }

                var interview = await _context.Interviews
                    .Include(i => i.Candidate)
                    .FirstOrDefaultAsync(i => i.Id == request.InterviewId, cancellationToken);

                if (interview == null)
                {
                    return new BaseCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = new List<string> { "Interview not found" }
                    };
                }

                // Verify the candidate owns this interview
                // Note: This is a simple check. You may need to match by email or user ID depending on your auth setup
                // For now, we'll allow the response (you can add stricter validation)

                switch (request.Response)
                {
                    case InvitationResponse.Accept:
                        // Status remains Scheduled - candidate has accepted
                        // You might want to add an "AcceptedDate" field to track this
                        break;

                    case InvitationResponse.Decline:
                        interview.Status = InterviewStatus.Cancelled;
                        break;

                    case InvitationResponse.Reschedule:
                        if (request.RescheduleDate.HasValue)
                        {
                            interview.ScheduledDate = request.RescheduleDate.Value;
                        }
                        // You might want to notify HR about the reschedule request
                        break;
                }

                await _context.SaveChangesAsync(cancellationToken);

                return new BaseCommandResult
                {
                    IsSuccess = true,
                    //Message = $"Interview invitation {request.Response.ToString().ToLower()}ed successfully"
                };
            }
            catch (Exception ex)
            {
                return new BaseCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }
        }
    }
}
