using Domain.Models.Contractors;
using System;
using System.Collections.Generic;

namespace Domain.Models
{
    public enum InterviewType
    {
        Online,
        InPerson,
        Phone
    }

    public enum InterviewRound
    {
        HR,
        Technical,
        Managerial,
        Final
    }

    public enum InterviewStatus
    {
        Scheduled,
        InProgress,
        Completed,
        Cancelled
    }

    public class Interview : ModelBase<Guid>
    {
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public virtual Job Job { get; set; }

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }

        public InterviewType Type { get; set; }
        public InterviewRound Round { get; set; }
        public DateTime ScheduledDate { get; set; }
        public int Duration { get; set; } // in minutes
        public InterviewStatus Status { get; set; }

        // Instructions & Notes
        public string PreparationNotes { get; set; }
        public string InterviewGuideUrl { get; set; }

        // Security Settings (for online interviews)
        public bool EnableWebcamMonitoring { get; set; }
        public bool RequireIdVerification { get; set; }

        // Metadata
        public string CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }

        // Navigation properties
        public virtual ICollection<InterviewQuestion> Questions { get; set; } = new List<InterviewQuestion>();
        public virtual ICollection<Interviewer> Interviewers { get; set; } = new List<Interviewer>();
        public virtual InterviewReport Report { get; set; }
    }
}
