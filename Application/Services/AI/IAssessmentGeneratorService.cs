using System.Collections.Generic;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace Application.Services.AI
{
    public interface IAssessmentGeneratorService
    {
        Task<AssessmentResponseDto> GenerateAssessmentAsync(
            string jobTitle,
            string[] allowedQuestionTypes,
            int numQuestions,
            string description = null
        );
    }

    public class AssessmentResponseDto
    {
        [JsonPropertyName("job_title")]
        public string JobTitle { get; set; }

        [JsonPropertyName("allowed_question_types")]
        public List<string> AllowedQuestionTypes { get; set; }

        [JsonPropertyName("num_questions")]
        public int NumQuestions { get; set; }

        [JsonPropertyName("sections")]
        public List<AssessmentSectionDto> Sections { get; set; }
    }

    public class AssessmentSectionDto
    {
        [JsonPropertyName("section_name")]
        public string SectionName { get; set; }

        [JsonPropertyName("questions")]
        public List<GeneratedQuestionDto> Questions { get; set; }
    }

    public class GeneratedQuestionDto
    {
        [JsonPropertyName("question_type")]
        public string QuestionType { get; set; }

        [JsonPropertyName("question_number")]
        public int QuestionNumber { get; set; }

        [JsonPropertyName("question_text")]
        public string QuestionText { get; set; }

        [JsonPropertyName("difficulty")]
        public string Difficulty { get; set; }

        [JsonPropertyName("options")]
        public List<string> Options { get; set; }

        [JsonPropertyName("answer")]
        public string Answer { get; set; }
    }
}
