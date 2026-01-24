
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Domain.Identity;
using System.Reflection;
using Infrastructure.Common.Extensions;
using Infrastructure.Interceptors;
using Microsoft.AspNetCore.ApiAuthorization.IdentityServer;
using Duende.IdentityServer.EntityFramework.Options;
using Domain.Models;
using System.Text.Json;




namespace Infrastructure;

public class ApplicationDbContext : ApiAuthorizationDbContext<ApplicationUser>
{
    private readonly AuditableEntitySaveChangesInterceptor _auditableEntitySaveChangesInterceptor;

    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options, IOptions<OperationalStoreOptions> operationalStoreOptions
        , AuditableEntitySaveChangesInterceptor auditableEntitySaveChangesInterceptor
        ) : base(options,operationalStoreOptions)
    {
        this._auditableEntitySaveChangesInterceptor = auditableEntitySaveChangesInterceptor;
        
    }


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {

        modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());


        modelBuilder.CheckForTrim();



        modelBuilder.Entity<RankResult>()
           .HasMany(r => r.Candidates)
           .WithOne(c => c.RankResult)
           .HasForeignKey(c => c.RankResultId)
           .OnDelete(DeleteBehavior.Cascade);

        // Candidate → CandidateCv (1-to-1)
        modelBuilder.Entity<Candidate>()
            .HasOne(c => c.CandidateCv)
            .WithOne(cv => cv.Candidate)
            .HasForeignKey<CandidateCv>(cv => cv.CandidateId)
            .OnDelete(DeleteBehavior.Cascade);

        // Candidate → TopCandidate (1-to-1, optional)
        modelBuilder.Entity<Candidate>()
            .HasOne(c => c.TopCandidate)
            .WithOne(tc => tc.Candidate)
            .HasForeignKey<TopCandidate>(tc => tc.CandidateId)
            .OnDelete(DeleteBehavior.Cascade);

        // Store List<string> as JSON in CandidateCv
        modelBuilder.Entity<CandidateCv>()
            .Property(cv => cv.Strengths)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions)null)
            );

        modelBuilder.Entity<CandidateCv>()
            .Property(cv => cv.Weaknesses)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions)null)
            );

        // Store List<string> as JSON in TopCandidate
        modelBuilder.Entity<TopCandidate>()
            .Property(tc => tc.Strengths)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions)null)
            );

        modelBuilder.Entity<TopCandidate>()
            .Property(tc => tc.Weaknesses)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions)null)
            );

        // Company - Users Relationship
        modelBuilder.Entity<ApplicationUser>()
            .HasOne(u => u.Company)
            .WithMany(c => c.Users)
            .HasForeignKey(u => u.CompanyId)
            .OnDelete(DeleteBehavior.Restrict); // Or SetNull/Cascade depending on requirement


        // JobApplication Relationships
        modelBuilder.Entity<JobApplication>()
            .HasOne(ja => ja.Job)
            .WithMany()
            .HasForeignKey(ja => ja.JobId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<JobApplication>()
            .HasOne(ja => ja.Candidate)
            .WithMany()
            .HasForeignKey(ja => ja.CandidateId)
            .OnDelete(DeleteBehavior.Cascade);


        modelBuilder.Entity<ActivityLog>()
            .HasOne(a => a.User)
            .WithMany()
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<BookmarkedVacancy>()
            .HasOne(bv => bv.User)
            .WithMany()
            .HasForeignKey(bv => bv.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<BookmarkedVacancy>()
            .HasOne(bv => bv.Job)
            .WithMany()
            .HasForeignKey(bv => bv.JobId)
            .OnDelete(DeleteBehavior.Cascade);

        base.OnModelCreating(modelBuilder);
    }
    

    
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.EnableSensitiveDataLogging();
        optionsBuilder.AddInterceptors(_auditableEntitySaveChangesInterceptor);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        //await _mediator.DispatchDomainEvents(this);

        return await base.SaveChangesAsync(cancellationToken);
    }
    public DbSet<RankProcess> RankProcesses { get; set; }
    public DbSet<RankResult> RankResults { get; set; }
    public DbSet<Candidate> Candidates { get; set; }
    public DbSet<ManualCandidate> ManualCandidates { get; set; }
    public DbSet<CandidateCv> CandidateCvs { get; set; }
    public DbSet<TopCandidate> TopCandidates { get; set; }
    public DbSet<Job> Job { get; set; }
    public DbSet<Assessment> Assessments { get; set; }
    public DbSet<Question> Questions { get; set; }
    public DbSet<AssessmentCandidate> AssessmentCandidates { get; set; }
    public DbSet<Interview> Interviews { get; set; }
    public DbSet<InterviewQuestion> InterviewQuestions { get; set; }
    public DbSet<Interviewer> Interviewers { get; set; }
    public DbSet<InterviewAnalysis> InterviewAnalyses { get; set; }
    public DbSet<InterviewFrameAnalysis> InterviewFrameAnalyses { get; set; }
    public DbSet<JobApplication> JobApplications { get; set; }
    public DbSet<SystemSetting> SystemSettings { get; set; }
    public DbSet<Company> Companies { get; set; }
    public DbSet<CandidateExperience> CandidateExperiences { get; set; }
    public DbSet<CandidateEducation> CandidateEducations { get; set; }
    public DbSet<CandidateSkill> CandidateSkills { get; set; }
    public DbSet<CandidateCertificate> CandidateCertificates { get; set; }
    public DbSet<ActivityLog> ActivityLogs { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<BookmarkedVacancy> BookmarkedVacancies { get; set; }




}
