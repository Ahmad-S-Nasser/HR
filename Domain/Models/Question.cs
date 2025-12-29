using System;

namespace Domain.Models
{
    public class Question
    {
        public Guid Id { get; set; }
        public Guid AssessmentId { get; set; }
        public Assessment Assessment { get; set; }
        public QuestionType Type { get; set; }
        public string QuestionText { get; set; }
        public int Order { get; set; }
        public bool IsAIGenerated { get; set; }
        public int Points { get; set; } // Score weight for this question
        
        // JSON field for dynamic properties based on question type
        // For MultiChoice: { "options": ["A", "B", "C"], "correctAnswer": 0, "multiSelect": false }
        // For Coding: { "language": "javascript", "starterCode": "...", "testCases": [...] }
        // For ScenarioBased: { "scenario": "...", "subQuestions": [...] }
        // For Text: { "placeholder": "...", "maxLength": 500, "required": true }
        public string ConfigurationJson { get; set; }
    }

    public enum QuestionType
    {
        Text = 1,
        Coding = 2,
        MultiChoice = 3,
        ScenarioBased = 4
    }
}
