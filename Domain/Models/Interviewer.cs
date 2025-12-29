using Domain.Models.Contractors;
using System;

namespace Domain.Models
{
    public class Interviewer : ModelBase<Guid>
    {
        public Guid InterviewId { get; set; }
        public virtual Interview Interview { get; set; }

        public string Name { get; set; }
        public string Role { get; set; }
        public string Email { get; set; }
    }
}
