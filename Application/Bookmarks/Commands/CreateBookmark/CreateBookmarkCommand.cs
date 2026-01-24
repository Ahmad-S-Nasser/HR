using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Bookmarks.Commands.CreateBookmark
{
    public record CreateBookmarkCommandResult : BaseCommandResult
    {
    }

    public record CreateBookmarkCommand : IRequest<CreateBookmarkCommandResult>
    {
        public Guid JobId { get; set; }
    }

    public class CreateBookmarkCommandHandler : IRequestHandler<CreateBookmarkCommand, CreateBookmarkCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public CreateBookmarkCommandHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<CreateBookmarkCommandResult> Handle(CreateBookmarkCommand request, CancellationToken cancellationToken)
        {
            var user = await _userService.GetCurrentUserAsync();
            if (user == null)
            {
                return new CreateBookmarkCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Unauthorized,
                    Errors = new System.Collections.Generic.List<string> { "User is not authenticated." }
                };
            }

            var jobExists = await _context.Job.AnyAsync(j => j.Id == request.JobId, cancellationToken);
            if (!jobExists)
            {
                 return new CreateBookmarkCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.NotFound,
                    Errors = new System.Collections.Generic.List<string> { "Job not found." }
                };
            }

            var existingBookmark = await _context.BookmarkedVacancies
                .FirstOrDefaultAsync(b => b.UserId == user.Id && b.JobId == request.JobId, cancellationToken);

            if (existingBookmark != null)
            {
                // Already bookmarked, return success idemptotently
                return new CreateBookmarkCommandResult { IsSuccess = true };
            }

            var bookmark = new BookmarkedVacancy
            {
                JobId = request.JobId,
                UserId = user.Id,
                BookmarkedDate = DateTime.UtcNow
            };

            _context.BookmarkedVacancies.Add(bookmark);
            await _context.SaveChangesAsync(cancellationToken);

            return new CreateBookmarkCommandResult { IsSuccess = true };
        }
    }
}
