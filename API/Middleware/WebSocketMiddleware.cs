using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Linq;
using System.Net.WebSockets;
using System.Text;
using System.Threading.Tasks;
using API.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Configuration;

namespace API.Middleware
{
    public class WebSocketMiddleware
    {
        private readonly RequestDelegate _next;

        public WebSocketMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            Console.WriteLine($"🔍 WebSocket Middleware: Path={context.Request.Path}, IsWebSocket={context.WebSockets.IsWebSocketRequest}");
            
            // Check if this is a WebSocket request for interview streaming
            if (context.Request.Path.StartsWithSegments("/ws/interview") && context.WebSockets.IsWebSocketRequest)
            {
                Console.WriteLine("✅ Matched /ws/interview WebSocket request");
                
                // Extract interview ID from path: /ws/interview/{id}
                var pathSegments = context.Request.Path.Value.Split('/', StringSplitOptions.RemoveEmptyEntries);
                if (pathSegments.Length >= 3)
                {
                    var interviewId = pathSegments[2];
                    Console.WriteLine($"📹 Interview ID: {interviewId}");

                    // Validate token from query string
                    if (!context.Request.Query.TryGetValue("token", out var token))
                    {
                        Console.WriteLine("❌ No token provided");
                        context.Response.StatusCode = 401;
                        await context.Response.WriteAsync("Unauthorized: No token provided");
                        return;
                    }

                    Console.WriteLine("🔐 Token found, accepting WebSocket...");
                    
                    // Accept WebSocket connection
                    var webSocket = await context.WebSockets.AcceptWebSocketAsync();
                    Console.WriteLine("✅ WebSocket accepted, starting handler...");

                    // Get handler from DI
                    var configuration = context.RequestServices.GetRequiredService<IConfiguration>();
                    var hubContext = context.RequestServices.GetRequiredService<IHubContext<InterviewAnalyticsHub>>();
                    var handler = new InterviewWebSocketHandler(configuration, hubContext);

                    // Handle the WebSocket connection
                    await handler.HandleWebSocket(context, interviewId, webSocket);
                    
                    return;
                }
                else
                {
                    Console.WriteLine($"❌ Invalid path segments: {pathSegments.Length}");
                }
            }

            await _next(context);
        }
    }

    public static class WebSocketMiddlewareExtensions
    {
        public static IApplicationBuilder UseInterviewWebSocket(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<WebSocketMiddleware>();
        }
    }
}
