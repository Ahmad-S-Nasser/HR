using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class JobApplication : ModelBase<Guid>
    {
        public Guid JobId { get; set; }
        public virtual Job Job { get; set; }

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }

        public DateTime AppliedDate { get; set; } = DateTime.UtcNow;
        public JobApplicationStatus Status { get; set; } = JobApplicationStatus.Applied;
        public string? CoverLetter { get; set; }
    }

    public enum JobApplicationStatus : byte
    {
        Applied = 1,
        InReview = 2,
        Shortlisted = 3,
        Interviewed = 4,
        Accepted = 5,
        Rejected = 6,
        Withdrawn = 7
    }
}
