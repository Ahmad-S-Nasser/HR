using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Bookmarks.Commands.DeleteBookmark
{
    public record DeleteBookmarkCommandResult : BaseCommandResult
    {
    }

    public record DeleteBookmarkCommand : IRequest<DeleteBookmarkCommandResult>
    {
        public Guid JobId { get; set; }
    }

    public class DeleteBookmarkCommandHandler : IRequestHandler<DeleteBookmarkCommand, DeleteBookmarkCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public DeleteBookmarkCommandHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<DeleteBookmarkCommandResult> Handle(DeleteBookmarkCommand request, CancellationToken cancellationToken)
        {
            var user = await _userService.GetCurrentUserAsync();
            if (user == null)
            {
                return new DeleteBookmarkCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Unauthorized,
                    Errors = new System.Collections.Generic.List<string> { "User is not authenticated." }
                };
            }

            var bookmark = await _context.BookmarkedVacancies
                .FirstOrDefaultAsync(b => b.UserId == user.Id && b.JobId == request.JobId, cancellationToken);

            if (bookmark == null)
            {
                 return new DeleteBookmarkCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.NotFound,
                    Errors = new System.Collections.Generic.List<string> { "Bookmark not found." }
                };
            }

            _context.BookmarkedVacancies.Remove(bookmark);
            await _context.SaveChangesAsync(cancellationToken);

            return new DeleteBookmarkCommandResult { IsSuccess = true };
        }
    }
}
