using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.UpdateQuestion
{
    public record UpdateQuestionCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record UpdateQuestionCommand : IRequest<UpdateQuestionCommandResult>
    {
        public Guid Id { get; set; }
        public string QuestionText { get; set; }
        public QuestionType Type { get; set; }
        public int Points { get; set; }
        public string ConfigurationJson { get; set; }
    }

    public class UpdateQuestionCommandHandler : IRequestHandler<UpdateQuestionCommand, UpdateQuestionCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public UpdateQuestionCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<UpdateQuestionCommandResult> Handle(UpdateQuestionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var question = await _context.Questions
                    .FirstOrDefaultAsync(q => q.Id == request.Id, cancellationToken);

                if (question == null)
                {
                    return new UpdateQuestionCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Question not found" }
                    };
                }

                question.QuestionText = request.QuestionText;
                question.Type = request.Type;
                question.Points = request.Points;
                question.ConfigurationJson = request.ConfigurationJson;

                _context.Questions.Update(question);
                await _context.SaveChangesAsync(cancellationToken);

                return new UpdateQuestionCommandResult
                {
                    IsSuccess = true,
                    Id = question.Id
                };
            }
            catch (Exception ex)
            {
                return new UpdateQuestionCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
