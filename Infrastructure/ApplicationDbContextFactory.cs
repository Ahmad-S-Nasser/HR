using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using System.IO;
using Infrastructure.Interceptors;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using Duende.IdentityServer.EntityFramework.Options;

namespace Infrastructure;

public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        // Try to find appsettings in the likely startup directory (API project)
        var path = Directory.GetCurrentDirectory(); 
        // If we are in Infrastructure folder, go up to API? 
        // Usually startup project directory is CurrentDirectory.
        
        var configuration = new ConfigurationBuilder()
            .SetBasePath(path)
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile("appsettings.Development.json", optional: true)
            .Build();

        var builder = new DbContextOptionsBuilder<ApplicationDbContext>();
        var connectionString = configuration.GetConnectionString("DefaultConnection");

        if (string.IsNullOrEmpty(connectionString))
        {
             // Fallback to the known connection string from previous view_file of appsettings
             connectionString = "Server=.;Database=HRAI;Integrated Security=false;User ID=ahmed;Password=01002057457;MultipleActiveResultSets=true;TrustServerCertificate=True";
        }

        builder.UseSqlServer(connectionString, b => b.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName));

        var httpContextAccessor = new DesignTimeHttpContextAccessor();
        var interceptor = new AuditableEntitySaveChangesInterceptor(httpContextAccessor);
        var operationalStoreOptions = Options.Create(new OperationalStoreOptions());

        return new ApplicationDbContext(builder.Options, operationalStoreOptions, interceptor);
    }
}

public class DesignTimeHttpContextAccessor : IHttpContextAccessor
{
    public HttpContext? HttpContext { get; set; }
}
