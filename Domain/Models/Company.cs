using Domain.Common;
using Domain.Models.Contractors;
using Domain.Identity;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Models;

public class Company : ModelBase<Guid>
{

    [Required]
    public string Name { get; set; }

    public string Domain { get; set; }

    public string LogoUrl { get; set; }

    public string Industry { get; set; }
    
    public string Size { get; set; }

    public string Address { get; set; }

    public string Website { get; set; }

    public string Description { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public virtual ICollection<ApplicationUser> Users { get; set; } = new List<ApplicationUser>();
}
