using Domain.Models.Contractors;
using System;

namespace Domain.Models
{
    public class CandidateSkill : ModelBase<Guid>
    {
        public string Name { get; set; }
        public int Level { get; set; } // 0-100
        public string Category { get; set; } // Frontend, Backend, etc.

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }
    }
}
