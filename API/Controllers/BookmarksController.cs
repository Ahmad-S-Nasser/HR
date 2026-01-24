using Application.Bookmarks.Commands.CreateBookmark;
using Application.Bookmarks.Commands.DeleteBookmark;
using Application.Bookmarks.Queries.GetBookmarkedVacancies;
using Application.Utilities.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Applicants")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BookmarksController : ControllerBase
    {
        private readonly IMediator _mediator;

        public BookmarksController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("{jobId}")]
        public async Task<ActionResult<CreateBookmarkCommandResult>> Create(Guid jobId)
        {
            return await _mediator.Send(new CreateBookmarkCommand { JobId = jobId });
        }

        [HttpDelete("{jobId}")]
        public async Task<ActionResult<DeleteBookmarkCommandResult>> Delete(Guid jobId)
        {
            return await _mediator.Send(new DeleteBookmarkCommand { JobId = jobId });
        }

        [HttpGet]
        public async Task<ActionResult<BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>>> Get([FromQuery] GetBookmarkedVacanciesQuery query)
        {
            return await _mediator.Send(query);
        }
    }
}
