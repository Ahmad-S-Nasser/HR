using System.Collections.Generic;
using System.Threading.Tasks;

namespace Application.Services.AI
{
    public interface IGeminiService
    {
        Task<List<GeneratedQuestion>> GenerateAssessmentQuestions(
            string jobTitle,
            string assessmentType,
            int numberOfQuestions,
            string additionalContext = null
        );

        Task<List<GeneratedInterviewQuestion>> GenerateInterviewQuestionsAsync(string prompt);
    }

    public class GeneratedQuestion
    {
        public string Type { get; set; } // "Text", "Coding", "MultiChoice", "ScenarioBased"
        public string QuestionText { get; set; }
        public int Points { get; set; }
        public string ConfigurationJson { get; set; }
    }

    public class GeneratedInterviewQuestion
    {
        public string QuestionText { get; set; }
        public List<string> Tags { get; set; }
        public string ExpectedAnswer { get; set; }
    }
}
