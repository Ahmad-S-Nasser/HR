using Application.VideoAnalysis.Models;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace Application.VideoAnalysis.Services;

/// <summary>
/// Service to communicate with Python AI Server
/// </summary>
public class PythonAIService : IPythonAIService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<PythonAIService> _logger;

    public PythonAIService(HttpClient httpClient, ILogger<PythonAIService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    /// <summary>
    /// Send frame to Python AI server for analysis
    /// </summary>
    /// <param name="frameData">Frame bytes (JPEG/PNG)</param>
    /// <returns>AI analysis result</returns>
    public async Task<AIAnalysisResultDto?> AnalyzeFrameAsync(byte[] frameData)
    {
        try
        {
            // Create multipart form data
            using var content = new MultipartFormDataContent();
            var fileContent = new ByteArrayContent(frameData);
            fileContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/jpeg");
            content.Add(fileContent, "file", "frame.jpg");

            // Send to Python AI server
            var response = await _httpClient.PostAsync("/analyze-frame", content);
            response.EnsureSuccessStatusCode();

            // Parse response
            var jsonResponse = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<AIAnalysisResultDto>(jsonResponse, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            _logger.LogInformation("Frame analyzed successfully: Face={FaceDetected}, Emotion={Emotion}", 
                result?.FaceDetected, result?.Emotion);

            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing frame with Python AI server");
            throw;
        }
    }
}
