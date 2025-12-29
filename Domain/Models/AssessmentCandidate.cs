using System;

namespace Domain.Models
{
    public class AssessmentCandidate
    {
        public Guid Id { get; set; }
        public Guid AssessmentId { get; set; }
        public Assessment Assessment { get; set; }
        public Guid CandidateId { get; set; }
        public Candidate Candidate { get; set; }
        public DateTime AssignedDate { get; set; }
        public DateTime? CompletedDate { get; set; }
        public AssessmentCandidateStatus Status { get; set; }
        public int? Score { get; set; }
    }

    public enum AssessmentCandidateStatus
    {
        Assigned = 1,
        InProgress = 2,
        Completed = 3,
        Expired = 4
    }
}
