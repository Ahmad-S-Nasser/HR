using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Commands.AddQuestion
{
    public record AddQuestionCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record AddQuestionCommand : IRequest<AddQuestionCommandResult>
    {
        public Guid AssessmentId { get; set; }
        public QuestionType Type { get; set; }
        public string QuestionText { get; set; }
        public int Points { get; set; }
        public string ConfigurationJson { get; set; }
        public int? Order { get; set; } // Optional, will append to end if not specified
    }

    public class AddQuestionCommandHandler : IRequestHandler<AddQuestionCommand, AddQuestionCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public AddQuestionCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AddQuestionCommandResult> Handle(AddQuestionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Validate assessment exists
                var assessment = await _context.Assessments.FindAsync(new object[] { request.AssessmentId }, cancellationToken);
                if (assessment == null)
                {
                    return new AddQuestionCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assessment not found" }
                    };
                }

                // Determine order
                var order = request.Order ?? await GetNextOrder(request.AssessmentId, cancellationToken);

                var question = new Question
                {
                    Id = Guid.NewGuid(),
                    AssessmentId = request.AssessmentId,
                    Type = request.Type,
                    QuestionText = request.QuestionText,
                    Points = request.Points,
                    Order = order,
                    IsAIGenerated = false,
                    ConfigurationJson = request.ConfigurationJson ?? "{}"
                };

                await _context.Questions.AddAsync(question, cancellationToken);
                await _context.SaveChangesAsync(cancellationToken);

                return new AddQuestionCommandResult
                {
                    IsSuccess = true,
                    Id = question.Id
                };
            }
            catch (Exception ex)
            {
                return new AddQuestionCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }

        private async Task<int> GetNextOrder(Guid assessmentId, CancellationToken cancellationToken)
        {
            var questions = await _context.Questions
                .Where(q => q.AssessmentId == assessmentId)
                .ToListAsync(cancellationToken);

            return questions.Any() ? questions.Max(q => q.Order) + 1 : 1;
        }
    }
}
