using Domain.Models.Contractors;
using System;

namespace Domain.Models
{
    public class CandidateEducation : ModelBase<Guid>
    {
        public string Institution { get; set; }
        public string Degree { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
        public string? Gpa { get; set; }

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }
    }
}
