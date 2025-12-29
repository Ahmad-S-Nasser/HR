using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace API.Hubs
{
    [Authorize]
    public class VideoStreamHub : Hub
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;
        private readonly IHubContext<InterviewAnalyticsHub> _analyticsHub;
        private readonly ILogger<VideoStreamHub> _logger;

        public VideoStreamHub(
            IHttpClientFactory httpClientFactory,
            IConfiguration configuration,
            IHubContext<InterviewAnalyticsHub> analyticsHub,
            ILogger<VideoStreamHub> logger)
        {
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
            _analyticsHub = analyticsHub;
            _logger = logger;
        }

        public async Task SendFrame(string interviewId, string frameData)
        {
            try
            {
                _logger.LogInformation($"📹 Received frame for interview {interviewId}");

                // Forward frame to Python AI service
                var pythonUrl = _configuration["VideoAnalysis:PythonAIBaseUrl"] ?? "http://localhost:8000";
                var client = _httpClientFactory.CreateClient();

                var payload = new
                {
                    interview_id = interviewId,
                    frame = frameData
                };

                _logger.LogInformation($"🚀 Forwarding frame to Python AI: {pythonUrl}/process-frame");

                var response = await client.PostAsJsonAsync($"{pythonUrl}/process-frame", payload);

                if (response.IsSuccessStatusCode)
                {
                    var analyticsJson = await response.Content.ReadAsStringAsync();
                    _logger.LogInformation($"✅ Received analytics from Python AI");

                    // Broadcast analytics to HR dashboard via SignalR
                    await _analyticsHub.Clients.Group($"Interview_{interviewId}")
                        .SendAsync("ReceiveAnalytics", analyticsJson);

                    // Acknowledge frame receipt to sender
                    await Clients.Caller.SendAsync("FrameAck");
                }
                else
                {
                    _logger.LogWarning($"⚠️ Python AI returned status: {response.StatusCode}");
                    await Clients.Caller.SendAsync("FrameError", $"AI service error: {response.StatusCode}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"❌ Error processing frame for interview {interviewId}");
                await Clients.Caller.SendAsync("FrameError", ex.Message);
            }
        }

        public override async Task OnConnectedAsync()
        {
            try
            {
                _logger.LogInformation($"✅ VideoStream client connected: {Context.ConnectionId}, User: {Context.UserIdentifier}");
                await base.OnConnectedAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Error in OnConnectedAsync");
                throw;
            }
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            try
            {
                if (exception != null)
                {
                    _logger.LogError(exception, $"🔌 VideoStream client disconnected with error: {Context.ConnectionId}");
                }
                else
                {
                    _logger.LogInformation($"🔌 VideoStream client disconnected: {Context.ConnectionId}");
                }
                await base.OnDisconnectedAsync(exception);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Error in OnDisconnectedAsync");
            }
        }
    }
}
