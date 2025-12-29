//using API.Hubs;
//using Application.AI.BackgroundServices;
using Application.AI.BackgroundServices;
using Configurations;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddStartupServices(builder.Configuration);
builder.Services.AddSignalR(options =>
{
    options.MaximumReceiveMessageSize = 10 * 1024 * 1024; // 10 MB
    options.EnableDetailedErrors = true;
}).AddMessagePackProtocol();  
builder.Services.AddHttpClient();
builder.Services.AddHttpClient<RankStatusBackgroundService>()
    .SetHandlerLifetime(TimeSpan.FromMinutes(5)); // optional
builder.Services.AddHostedService<RankStatusBackgroundService>();
builder.Services.AddHttpContextAccessor();


var app = builder.Build();

app.ConfigureApplication();

app.UseWebSockets();

// Map SignalR hubs
app.MapHub<API.hubs.AnalysisHub>("/analysisHub");
app.MapHub<API.Hubs.InterviewAnalyticsHub>("/interviewAnalyticsHub");
app.MapHub<API.Hubs.VideoStreamHub>("/videoStreamHub");

app.Run();
