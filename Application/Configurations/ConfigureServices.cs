using Application.Common.Interfaces;
using Application.Services.Email;
using Application.Services.File;
using Application.Services.ImageCompress;
using Application.Services.Notificationsd;
using Application.Services.SignalR;
using Application.Services.UserService;
using Application.Services.VideoAnalysis;
using Application.Services.ActivityLogger;
using FluentValidation;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;
using Application.Services.Notification;

namespace Application.Configurations
{
    public static class ConfigureServices
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
            services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));
            //services.AddMapster();
            //services.AddScoped<INotificationSender,EmailSender>();
            services.AddTransient<EmailSender>();
            services.AddTransient<FCMNotificationSender>();
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<Application.Utilities.Contractors.IFileService, LocalFiletService>();
            services.AddScoped<LocalFiletService>(); // Register concrete type for handlers that inject it directly
            
            services.AddScoped<IUserService, UserService>();
            //services.AddScoped<IImageCompress, ImageCompress>();

            //FirebaseApp.Create(new AppOptions()
            //{
            //    Credential = GoogleCredential.FromFile(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "TaskManager-Firebase-Key.json"))
            //});
            
            services.AddDistributedMemoryCache(options => { });

            // Configure HttpClient for PythonAIService to communicate with Python AI server
            services.AddHttpClient<Application.VideoAnalysis.Services.IPythonAIService, Application.VideoAnalysis.Services.PythonAIService>((serviceProvider, client) =>
            {
                var config = serviceProvider.GetRequiredService<IConfiguration>();
                var baseUrl = config["VideoAnalysis:PythonAIBaseUrl"] ?? "http://localhost:8000";
                var timeoutSeconds = int.Parse(config["VideoAnalysis:TimeoutSeconds"] ?? "30");
                
                client.BaseAddress = new Uri(baseUrl);
                client.Timeout = TimeSpan.FromSeconds(timeoutSeconds);
            });

            services.AddScoped<ISignalRBroadcastService, SignalRBroadcastService>();

            services.AddScoped<IEmailService, EmailService>();
            services.AddScoped<IActivityLoggerService, ActivityLoggerService>();
            services.AddScoped<INotificationService, NotificationService>();

            return services;
        }
    }
}
