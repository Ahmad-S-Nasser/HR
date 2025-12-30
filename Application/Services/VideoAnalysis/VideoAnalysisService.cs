using Application.Interviews.Models;
using Application.Services.VideoAnalysis;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace Application.Services.VideoAnalysis;

/// <summary>
/// Service for analyzing video frames via Python AI server
/// </summary>
public class VideoAnalysisService : IVideoAnalysisService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<VideoAnalysisService> _logger;

    public VideoAnalysisService(HttpClient httpClient, ILogger<VideoAnalysisService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    /// <summary>
    /// Analyzes a video frame by sending it to the Python AI server
    /// </summary>
    public async Task<AIAnalysisResult?> AnalyzeFrameAsync(byte[] frameData, CancellationToken cancellationToken = default)
    {
        try
        {
            _logger.LogDebug("Sending frame to AI server, size: {Size} bytes", frameData.Length);

            // Create multipart form data
            using var content = new MultipartFormDataContent();
            var fileContent = new ByteArrayContent(frameData);
            fileContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/jpeg");
            content.Add(fileContent, "file", "frame.jpg");

            // Send to Python AI server
            var response = await _httpClient.PostAsync("/analyze-frame", content, cancellationToken);
            
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("AI server returned error: {StatusCode}", response.StatusCode);
                return null;
            }

            // Parse response
            var jsonResponse = await response.Content.ReadAsStringAsync(cancellationToken);
            _logger.LogTrace("AI server response: {Response}", jsonResponse);

            var result = JsonSerializer.Deserialize<AIAnalysisResult>(jsonResponse, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (result != null)
            {
                _logger.LogInformation("Frame analyzed successfully: Face={FaceDetected}, Emotion={Emotion}, Attention={AttentionScore}",
                    result.FaceDetected, result.Emotion, result.AttentionScore);
            }

            return result;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error communicating with AI server");
            throw new ApplicationException($"Failed to communicate with AI analysis server {_httpClient.BaseAddress}", ex);
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "Error deserializing AI server response");
            throw new ApplicationException("Invalid response from AI analysis server", ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error analyzing frame");
            throw;
        }
    }
}
