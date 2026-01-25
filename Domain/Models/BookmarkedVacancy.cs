using System;
using Domain.Identity;
using System.ComponentModel.DataAnnotations.Schema;
using Domain.Models.Contractors;

namespace Domain.Models
{
    public class BookmarkedVacancy : ModelBase<Guid>
    {
        public Guid JobId { get; set; }
        [ForeignKey("JobId")]
        public virtual Job Job { get; set; }

        public string UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual ApplicationUser User { get; set; }

        public DateTime BookmarkedDate { get; set; } = DateTime.UtcNow;
    }
}
