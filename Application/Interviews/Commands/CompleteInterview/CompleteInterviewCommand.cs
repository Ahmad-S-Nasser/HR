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

namespace Application.Interviews.Commands.CompleteInterview
{
    public record CompleteInterviewCommand : IRequest<BaseCommandResult>
    {
        public Guid InterviewId { get; set; }
    }

    public class CompleteInterviewCommandHandler : IRequestHandler<CompleteInterviewCommand, BaseCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public CompleteInterviewCommandHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<BaseCommandResult> Handle(CompleteInterviewCommand request, CancellationToken cancellationToken)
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

                // Validate interview can be completed
                if (interview.Status != InterviewStatus.InProgress && interview.Status != InterviewStatus.Scheduled)
                {
                    return new BaseCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.ValidationError,
                        Errors = new List<string> { $"Interview cannot be completed. Current status: {interview.Status}" }
                    };
                }

                // Update status to Completed
                interview.Status = InterviewStatus.Completed;
                await _context.SaveChangesAsync(cancellationToken);

                return new BaseCommandResult
                {
                    IsSuccess = true,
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
