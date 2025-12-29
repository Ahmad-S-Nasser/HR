using Domain.Models.Contractors;
using System;

namespace Domain.Models
{
    public enum InterviewQuestionType
    {
        MultipleChoice,
        OpenEnded,
        TechnicalCoding,
        Behavioral
    }

    public enum QuestionDifficulty
    {
        Easy,
        Medium,
        Hard
    }

    public class InterviewQuestion : ModelBase<Guid>
    {
        public Guid InterviewId { get; set; }
        public virtual Interview Interview { get; set; }

        public string QuestionText { get; set; }
        public InterviewQuestionType QuestionType { get; set; }
        public QuestionDifficulty DifficultyLevel { get; set; }
        public bool IsAIGenerated { get; set; }
        public string ConfigurationJson { get; set; } // For type-specific configuration
        public int Order { get; set; }
    }
}
