using Domain.Models.Contractors;
using Domain.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class Candidate : ModelBase<Guid>
    {
        public string Name { get; set; }
        public string? Email { get; set; }  // Email extracted from CV to match with users
        public int Rating { get; set; }
        public string Match { get; set; }
        
        // Profile Fields
        public string? Title { get; set; }
        public string? Summary { get; set; }
        public string? Location { get; set; }
        public string? Phone { get; set; }

        // Link to system user
        public string? UserId { get; set; }
        public virtual ApplicationUser? User { get; set; }

        public Guid RankResultId { get; set; }
        public virtual RankResult RankResult { get; set; }

        public virtual CandidateCv CandidateCv { get; set; }
        public virtual TopCandidate TopCandidate { get; set; }

        public virtual ICollection<CandidateExperience> Experience { get; set; } = new List<CandidateExperience>();
        public virtual ICollection<CandidateEducation> Education { get; set; } = new List<CandidateEducation>();
        public virtual ICollection<CandidateSkill> Skills { get; set; } = new List<CandidateSkill>();
        public virtual ICollection<CandidateCertificate> Certificates { get; set; } = new List<CandidateCertificate>();
    }
}
