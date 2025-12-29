using Microsoft.AspNetCore.Http;
using System;
using System.Net.WebSockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using System.Net.Http;
using System.IO;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.SignalR;

namespace API.Hubs
{
    public class InterviewWebSocketHandler
    {
        private readonly IConfiguration _configuration;
        private readonly IHubContext<InterviewAnalyticsHub> _hubContext;

        public InterviewWebSocketHandler(IConfiguration configuration, IHubContext<InterviewAnalyticsHub> hubContext)
        {
            _configuration = configuration;
            _hubContext = hubContext;
        }

        public async Task HandleWebSocket(HttpContext context, string interviewId, WebSocket webSocket)
        {
            var buffer = new byte[1024 * 256]; // 256KB buffer for video frames
            
            // Connect to Python AI service
            var pythonUrl = _configuration["VideoAnalysis:PythonAIBaseUrl"] ?? "http://localhost:8000";
            var pythonWsUrl = pythonUrl.Replace("http://", "ws://").Replace("https://", "wss://");
            var pythonWebSocket = new ClientWebSocket();

            try
            {
                // Connect to Python AI WebSocket
                await pythonWebSocket.ConnectAsync(
                    new Uri($"{pythonWsUrl}/ws/interview/{interviewId}"), 
                    CancellationToken.None
                );

                Console.WriteLine($"✅ Connected to Python AI for interview {interviewId}");

                // Create tasks for bidirectional relay
                var receiveFromFrontend = Task.Run(async () =>
                {
                    try
                    {
                        while (webSocket.State == WebSocketState.Open && pythonWebSocket.State == WebSocketState.Open)
                        {
                            var result = await webSocket.ReceiveAsync(new ArraySegment<byte>(buffer), CancellationToken.None);

                            if (result.MessageType == WebSocketMessageType.Close)
                            {
                                await webSocket.CloseAsync(WebSocketCloseStatus.NormalClosure, "Closing", CancellationToken.None);
                                await pythonWebSocket.CloseAsync(WebSocketCloseStatus.NormalClosure, "Closing", CancellationToken.None);
                                break;
                            }

                            // Forward frame to Python AI
                            if (result.MessageType == WebSocketMessageType.Binary)
                            {
                                await pythonWebSocket.SendAsync(
                                    new ArraySegment<byte>(buffer, 0, result.Count),
                                    WebSocketMessageType.Binary,
                                    result.EndOfMessage,
                                    CancellationToken.None
                                );
                            }
                        }
                    } 
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Error receiving from frontend: {ex.Message}");
                    }
                });

                var receiveFromPython = Task.Run(async () =>
                {
                    try
                    {
                        var pythonBuffer = new byte[1024 * 4]; // 4KB for analytics responses
                        
                        while (webSocket.State == WebSocketState.Open && pythonWebSocket.State == WebSocketState.Open)
                        {
                            var result = await pythonWebSocket.ReceiveAsync(new ArraySegment<byte>(pythonBuffer), CancellationToken.None);

                            if (result.MessageType == WebSocketMessageType.Close)
                            {
                                break;
                            }

                            // Parse analytics from Python and send to HR via SignalR
                            if (result.MessageType == WebSocketMessageType.Text)
                            {
                                var message = Encoding.UTF8.GetString(pythonBuffer, 0, result.Count);
                                
                                // Send analytics to HR dashboard via SignalR
                                await _hubContext.Clients.Group($"Interview_{interviewId}")
                                    .SendAsync("ReceiveAnalytics", message);
                                
                                // Also send acknowledgment back to frontend
                                await webSocket.SendAsync(
                                    new ArraySegment<byte>(Encoding.UTF8.GetBytes("ACK")),
                                    WebSocketMessageType.Text,
                                    true,
                                    CancellationToken.None
                                );
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Error receiving from Python: {ex.Message}");
                    }
                });

                // Wait for both tasks to complete
                await Task.WhenAll(receiveFromFrontend, receiveFromPython);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ WebSocket handler error: {ex.Message}");
            }
            finally
            {
                if (pythonWebSocket.State == WebSocketState.Open)
                {
                    await pythonWebSocket.CloseAsync(WebSocketCloseStatus.NormalClosure, "Closing", CancellationToken.None);
                }
                pythonWebSocket.Dispose();
            }
        }
    }
}
