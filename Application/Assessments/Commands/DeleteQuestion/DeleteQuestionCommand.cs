using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.DeleteQuestion
{
    public record DeleteQuestionCommandResult : BaseCommandResult
    {
    }

    public record DeleteQuestionCommand : IRequest<DeleteQuestionCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class DeleteQuestionCommandHandler : IRequestHandler<DeleteQuestionCommand, DeleteQuestionCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public DeleteQuestionCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DeleteQuestionCommandResult> Handle(DeleteQuestionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var question = await _context.Questions
                    .FirstOrDefaultAsync(q => q.Id == request.Id, cancellationToken);

                if (question == null)
                {
                    return new DeleteQuestionCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Question not found" }
                    };
                }

                _context.Questions.Remove(question);
                await _context.SaveChangesAsync(cancellationToken);

                return new DeleteQuestionCommandResult
                {
                    IsSuccess = true
                };
            }
            catch (Exception ex)
            {
                return new DeleteQuestionCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
