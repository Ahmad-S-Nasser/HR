using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class RankProcess : ModelBase<Guid>
    {
        
        public string JobId { get; set; }
        public string Status { get; set; } // Started, InProgress, Completed, Failed
        public DateTime StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; } 
        public virtual ICollection<RankResult> RankResults { get; set; } = new List<RankResult>();
    }
}
