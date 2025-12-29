using Domain.Models.Contractors;
using System;
using System.Collections.Generic;

namespace Domain.Models
{
    public class Assessment : ModelBase<Guid>
    {
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public Job Job { get; set; }
        public AssessmentType Type { get; set; }
        public AssessmentStatus Status { get; set; }
      
        public int Duration { get; set; } // Duration in minutes
        public ICollection<Question> Questions { get; set; }
        public ICollection<AssessmentCandidate> AssessmentCandidates { get; set; }
    }

    public enum AssessmentType
    {
        Technical = 1,
        Behavioral = 2,
        Creative = 3
    }

    public enum AssessmentStatus
    {
        Draft = 1,
        Active = 2,
        Archived = 3
    }
}
