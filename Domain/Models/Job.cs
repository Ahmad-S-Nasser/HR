using Domain.Models.Contractors;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class Job : ModelBase<Guid>
    {
        public string Title { get; set; }
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        public string? Email { get; set; }
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        [Precision(18,2)]
        public decimal? Price { get; set; }
        public JobStatus Status { get; set; } = JobStatus.Pending;
        public DateTime? StatusChangedDate { get; set; }
        public string? EmailSubject { get; set; }

        // Structured Job Description Fields (from AI generator)
        public string? AboutThisJob { get; set; }
        public string? Responsibilities { get; set; }  // JSON array stored as string
        public string? Qualifications { get; set; }    // JSON array stored as string
        public string? Benefits { get; set; }          // JSON object stored as string
        public string? Location { get; set; }
 
        public virtual ICollection<RankResult> RankResults { get; set; } = new List<RankResult>();
        public virtual ICollection<ManualCandidate> ManualCandidates { get; set; } = new List<ManualCandidate>();
        public JobType JobType { get; set; } = JobType.FullTime;
    }

    public enum JobStatus : byte
    {
        Pending = 1,
        Published = 2,
        Created = 3,
        Closed = 4,
        Archived = 5
    }

    public enum JobType : byte
    {
        FullTime = 1,
        PartTime = 2,
        Contract = 3,
        Internship = 4,
        Freelance = 5
    }

}
