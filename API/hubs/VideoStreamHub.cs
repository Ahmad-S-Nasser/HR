using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Application.Services.VideoAnalysis;

namespace API.Hubs
{
    [Authorize]
    public class VideoStreamHub : Hub
    {
        private readonly IVideoAnalysisService _videoAnalysisService;
        private readonly IHubContext<InterviewAnalyticsHub> _analyticsHub;
        private readonly ILogger<VideoStreamHub> _logger;

        public VideoStreamHub(
            IVideoAnalysisService videoAnalysisService,
            IHubContext<InterviewAnalyticsHub> analyticsHub,
            ILogger<VideoStreamHub> logger)
        {
            _videoAnalysisService = videoAnalysisService;
            _analyticsHub = analyticsHub;
            _logger = logger;
        }

        public async Task SendFrame(string interviewId, string frameData)
        {
            try
            {
                if (string.IsNullOrEmpty(frameData))
                {
                    await Clients.Caller.SendAsync("FrameError", "Empty frame data");
                    return;
                }

                var base64Part = frameData.Contains(",") ? frameData.Split(',')[1] : frameData;
                _logger.LogDebug($"Processing frame for {interviewId}, base64 length: {base64Part.Length}");
                
                byte[] imageData;
                try 
                {
                    imageData = Convert.FromBase64String(base64Part);
                }
                catch (FormatException ex)
                {
                    _logger.LogError(ex, $"Invalid base64 for interview {interviewId}");
                    await Clients.Caller.SendAsync("FrameError", "Invalid image format received by server");
                    return;
                }

                var analysisResult = await _videoAnalysisService.AnalyzeFrameAsync(imageData);

                if (analysisResult != null)
                {
                    _logger.LogInformation($"✅ Analysis complete for interview {interviewId}");

                    // Broadcast analytics to HR dashboard
                    await _analyticsHub.Clients.Group($"Interview_{interviewId}")
                        .SendAsync("ReceiveAnalytics", JsonSerializer.Serialize(analysisResult));

                    // Acknowledge frame receipt to sender
                    await Clients.Caller.SendAsync("FrameAck");
                }
                else
                {
                    _logger.LogWarning($"AI analysis failed for interview {interviewId}");
                    await Clients.Caller.SendAsync("FrameError", "AI analysis returned no result");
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
