using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class ManualCandidate : ModelBase<Guid>
    {
        public Guid JobId { get; set; }
        public virtual Job Job { get; set; }
        public string Name { get; set; }
        public string JobTitle { get; set; }
        public string Description { get; set; }
        public string CVURL { get; set; }
    }
}
