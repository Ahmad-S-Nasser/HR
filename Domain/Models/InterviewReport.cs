using Domain.Models.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    public class InterviewReport : ModelBase<Guid>
    {
        public int Id { get; set; }
        public string Summary { get; set; }
        public string Notes { get; set; }

        public Guid InterviewId { get; set; }
        public virtual Interview Interview { get; set; }
    }

}
