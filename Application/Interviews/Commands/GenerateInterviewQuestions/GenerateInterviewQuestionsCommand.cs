using Application.Services.AI;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Interviews.Commands.GenerateInterviewQuestions
{
    public class InterviewQuestionDto
    {
        public string QuestionText { get; set; }
        public InterviewQuestionType QuestionType { get; set; }
        public QuestionDifficulty DifficultyLevel { get; set; }
        public string ConfigurationJson { get; set; }
    }

    public record GenerateInterviewQuestionsCommandResult : BaseCommandResult
    {
        public List<InterviewQuestionDto> Questions { get; set; }
    }

    public record GenerateInterviewQuestionsCommand : IRequest<GenerateInterviewQuestionsCommandResult>
    {
        public Guid JobId { get; set; }
        public InterviewRound Round { get; set; }
        public QuestionDifficulty DifficultyLevel { get; set; }
        public int NumberOfQuestions { get; set; } = 5;
    }

    public class GenerateInterviewQuestionsCommandHandler : IRequestHandler<GenerateInterviewQuestionsCommand, GenerateInterviewQuestionsCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IGeminiService _geminiService;

        public GenerateInterviewQuestionsCommandHandler(ApplicationDbContext context, IGeminiService geminiService)
        {
            _context = context;
            _geminiService = geminiService;
        }

        public async Task<GenerateInterviewQuestionsCommandResult> Handle(GenerateInterviewQuestionsCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Get job details
                var job = await _context.Job
                    .FirstOrDefaultAsync(j => j.Id == request.JobId, cancellationToken);

                if (job == null)
                {
                    return new GenerateInterviewQuestionsCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job not found" }
                    };
                }

                // Build prompt based on round type
                var prompt = BuildPromptForRound(job, request.Round, request.DifficultyLevel, request.NumberOfQuestions);

                // Generate questions using Gemini
                var generatedQuestions = await _geminiService.GenerateInterviewQuestionsAsync(prompt);

                // Convert to DTOs
                var questionDtos = generatedQuestions.Select((q, index) => new InterviewQuestionDto
                {
                    QuestionText = q.QuestionText,
                    QuestionType = DetermineQuestionType(request.Round),
                    DifficultyLevel = request.DifficultyLevel,
                    ConfigurationJson = JsonSerializer.Serialize(new
                    {
                        tags = q.Tags,
                        expectedAnswer = q.ExpectedAnswer,
                        difficulty = request.DifficultyLevel.ToString()
                    })
                }).ToList();

                return new GenerateInterviewQuestionsCommandResult
                {
                    IsSuccess = true,
                    Questions = questionDtos
                };
            }
            catch (Exception ex)
            {
                return new GenerateInterviewQuestionsCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }

        private string BuildPromptForRound(Job job, InterviewRound round, QuestionDifficulty difficulty, int count)
        {
            var basePrompt = $"Generate {count} interview questions for a {job.Title} position. ";
            
            switch (round)
            {
                case InterviewRound.HR:
                    basePrompt += $"These are HR screening questions. Focus on: cultural fit, work ethic, motivation, communication skills, conflict resolution, and career goals. Difficulty: {difficulty}";
                    break;
case InterviewRound.Technical:
                    basePrompt += $"These are technical interview questions. Focus on: technical skills, problem-solving abilities, coding knowledge, system design, and relevant technologies for {job.Title}. Difficulty: {difficulty}. Include both theoretical and practical questions.";
                    break;
                case InterviewRound.Managerial:
                    basePrompt += $"These are managerial interview questions. Focus on: leadership style, decision-making, team management, project handling, strategic thinking, and people management. Difficulty: {difficulty}";
                    break;
                case InterviewRound.Final:
                    basePrompt += $"These are final round interview questions. Focus on: long-term vision, company fit, negotiation, expectations, and closing concerns. Difficulty: {difficulty}";
                    break;
            }

            basePrompt += " Return questions in JSON format with fields: questionText, tags (array), and expectedAnswer (brief guideline).";
            return basePrompt;
        }

        private InterviewQuestionType DetermineQuestionType(InterviewRound round)
        {
            return round switch
            {
                InterviewRound.HR => InterviewQuestionType.Behavioral,
                InterviewRound.Technical => InterviewQuestionType.TechnicalCoding,
                InterviewRound.Managerial => InterviewQuestionType.OpenEnded,
                InterviewRound.Final => InterviewQuestionType.OpenEnded,
                _ => InterviewQuestionType.OpenEnded
            };
        }
    }
}
