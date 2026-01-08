using Domain.Models.Contractors;
using System;

namespace Domain.Models
{
    public class CandidateExperience : ModelBase<Guid>
    {
        public string Company { get; set; }
        public string Position { get; set; }
        public string StartDate { get; set; } // Storing as string to handle "YYYY-MM" or similar formats easily, or could use DateTime
        public string EndDate { get; set; } // "Present" or date
        public string Location { get; set; }
        public string Description { get; set; }
        public List<string> Skills { get; set; } = new List<string>(); // Simple list of skills used

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }
    }
}
