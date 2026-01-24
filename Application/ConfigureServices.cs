using Application.Common.Interfaces;
using Application.Services.ActivityLogger;
using Application.Services.Notification;
using Application.Services.File;
using Application.Utilities.Contractors;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;

namespace Application;

public static class ConfigureServices
{
    /// <summary>
    /// Register Application layer services
    /// </summary>
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        // Register MediatR with all handlers in this assembly
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

        // Application layer service interfaces are registered here
        // Implementations will be provided by Infrastructure layer
        services.AddScoped<IActivityLoggerService, ActivityLoggerService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IFileService, LocalFiletService>();
        services.AddScoped<LocalFiletService>(); // Register concrete type for handlers that inject it directly

        return services;
    }
}
