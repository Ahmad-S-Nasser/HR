using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class TopCandidate : ModelBase<Guid>
    {
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }
    }
}
