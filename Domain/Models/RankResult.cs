using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class RankResult : ModelBase<Guid>
    {
        public string AIJobId { get; set; }
        public DateTime GeneratedAt { get; set; }


        public Guid? JobId { get; set; }
        public virtual Job? Job { get; set; } 
        public ICollection<Candidate> Candidates { get; set; } = new List<Candidate>();
    }
}
