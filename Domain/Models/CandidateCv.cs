using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class CandidateCv : ModelBase<Guid>
    {
        public string FileName { get; set; }
        public string JobTitle { get; set; }
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }
        public string Response { get; set; }

        public bool IsPublic { get; set; } = false;
        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }
    }
}
