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

namespace Application.Assessments.Commands.GenerateAIQuestions
{
    public record GenerateAIQuestionsCommandResult : BaseCommandResult
    {
        public List<QuestionDto> GeneratedQuestions { get; set; }
    }

    public class QuestionDto
    {
        public Guid Id { get; set; }
        public string Type { get; set; }
        public string QuestionText { get; set; }
        public int Points { get; set; }
        public int Order { get; set; }
        public bool IsAIGenerated { get; set; }
        public string ConfigurationJson { get; set; }
        public string Section { get; set; }
    }

    public record GenerateAIQuestionsCommand : IRequest<GenerateAIQuestionsCommandResult>
    {
        public Guid? AssessmentId { get; set; }
        public Guid JobId { get; set; }
        public string AssessmentType { get; set; }
        public int NumberOfQuestions { get; set; }
        public string AdditionalContext { get; set; }
    }

    public class GenerateAIQuestionsCommandHandler : IRequestHandler<GenerateAIQuestionsCommand, GenerateAIQuestionsCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IAssessmentGeneratorService _assessmentService;

        public GenerateAIQuestionsCommandHandler(ApplicationDbContext context, IAssessmentGeneratorService assessmentService)
        {
            _context = context;
            _assessmentService = assessmentService;
        }

        public async Task<GenerateAIQuestionsCommandResult> Handle(GenerateAIQuestionsCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Fetch job details using JobId
                var job = await _context.Job
                    .FirstOrDefaultAsync(j => j.Id == request.JobId, cancellationToken);

                if (job == null)
                {
                    return new GenerateAIQuestionsCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job not found" }
                    };
                }

                // Map UI type to allow list
                // "technical", "behavioral", "creative"
                var allowedTypes = new List<string> { "MCQ", "Short Answer", "True/False" };
                if (request.AssessmentType?.ToLower() == "coding")
                {
                    allowedTypes.Add("Simulation"); // Assuming this maps to coding or similar
                }
                 // Simple mapping logic - can be expanded
                if (request.AssessmentType?.ToLower() == "technical")
                {
                     allowedTypes = new List<string> { "MCQ", "Short Answer", "Simulation" };
                }

                // Call Assessment Generator Service
                var assessment = await _assessmentService.GenerateAssessmentAsync(
                    job.Title,
                    allowedTypes.ToArray(),
                    request.NumberOfQuestions,
                    request.AdditionalContext
                );

                if (assessment == null || assessment.Sections == null)
                {
                    return new GenerateAIQuestionsCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.Error,
                        Errors = { "Failed to generate assessment from AI service" }
                    };
                }

                // Convert to QuestionDto objects WITHOUT saving to database
                var questionDtos = new List<QuestionDto>();
                int order = 1;

                foreach (var section in assessment.Sections)
                {
                    foreach (var genQuestion in section.Questions)
                    {
                        // Map internal AI types to backend types
                        string backendType = "Text";
                        if (genQuestion.QuestionType.Contains("MCQ")) backendType = "MultiChoice";
                        else if (genQuestion.QuestionType.Contains("Simulation")) backendType = "ScenarioBased"; 
                        // Note: "Coding" isn't explicitly in the sample AI output, but Simulation might cover it.
                        // Ideally we align the AI prompts with Backend Enums.
                        
                        // Create configuration JSON
                        var config = new Dictionary<string, object>
                        {
                            { "difficulty", genQuestion.Difficulty },
                            { "correctAnswer", genQuestion.Answer } // Storing answer text/explanation
                        };

                        if (genQuestion.Options != null && genQuestion.Options.Count > 0)
                        {
                             config.Add("options", genQuestion.Options);
                             // If the answer is one of the options, we might want to find its index if the UI expects an index
                             // The sample UI seems to bind to the text value.
                        }
                        
                        questionDtos.Add(new QuestionDto
                        {
                            Id = Guid.NewGuid(),
                            Type = backendType,
                            QuestionText = genQuestion.QuestionText,
                            Points = 10, // Default or logic based on difficulty
                            Order = order++,
                            IsAIGenerated = true,
                            ConfigurationJson = JsonSerializer.Serialize(config),
                            Section = section.SectionName
                        });
                    }
                }

                return new GenerateAIQuestionsCommandResult
                {
                    IsSuccess = true,
                    GeneratedQuestions = questionDtos
                };
            }
            catch (Exception ex)
            {
                return new GenerateAIQuestionsCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
