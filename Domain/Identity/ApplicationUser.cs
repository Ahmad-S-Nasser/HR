using Microsoft.AspNetCore.Identity;
using Domain.Common;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;

namespace Domain.Identity;

public class ApplicationUser : IdentityUser
{


    public string Name { get; set; }
    
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;

    public Guid? CompanyId { get; set; }
    
    [ForeignKey("CompanyId")]
    public Domain.Models.Company Company { get; set; }

    [DataType(DataType.DateTime)]
    public DateTime CreatedDate { get; set; }

    [DataType(DataType.DateTime)]
    public DateTime ModifiedDate { get; set; } = DateTime.UtcNow;

    // profile

    [NotMapped]
    public string Image { get; set; } 

    // Notification Preferences
    public bool AssessmentsNotificationsEnabled { get; set; } = true;
    public bool InterviewsNotificationsEnabled { get; set; } = true;
    public bool JobSuggestionsNotificationsEnabled { get; set; } = false;
    public bool ApplicationUpdatesNotificationsEnabled { get; set; } = true;
    public bool EmailNotificationsEnabled { get; set; } = true;
    public bool SmsNotificationsEnabled { get; set; } = false;
    public bool InAppNotificationsEnabled { get; set; } = true;

    // Privacy Settings
    public bool ProfileVisible { get; set; } = true;
    public bool ShareWithThirdParty { get; set; } = false;
    public bool AllowRecruiterContact { get; set; } = true;

    // Preferences
    public string Language { get; set; } = "en";
    public string Timezone { get; set; } = "UTC";
    public string PreferredJobTypes { get; set; } = ""; // Comma separated
    public string PreferredDepartments { get; set; } = ""; // Comma separated
    public decimal? MinSalary { get; set; }
    public decimal? MaxSalary { get; set; }

    // hide from serialization
    [JsonIgnore]
    public override string SecurityStamp { get => base.SecurityStamp; set => base.SecurityStamp = value; }
    [JsonIgnore]
    public override string NormalizedEmail { get => base.NormalizedEmail; set => base.NormalizedEmail = value; }
    [JsonIgnore]
    public override string? NormalizedUserName { get => base.NormalizedUserName; set => base.NormalizedUserName = value; }
    [JsonIgnore]
    public override string ConcurrencyStamp { get => base.ConcurrencyStamp; set => base.ConcurrencyStamp = value; }
    [JsonIgnore]
    public override string PasswordHash { get => base.PasswordHash; set => base.PasswordHash = value; }
    [JsonIgnore]
    public override bool TwoFactorEnabled { get => base.TwoFactorEnabled; set => base.TwoFactorEnabled = value; }
    [JsonIgnore]
    public override int AccessFailedCount { get => base.AccessFailedCount; set => base.AccessFailedCount = value; }
    [NotMapped]
    public IList<string> Roles { get; set; }
}


