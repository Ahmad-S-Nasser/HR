using DotNetBackend.Features.FrameProcessing;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace DotNetBackend.Controllers;

/// <summary>
/// Controller for receiving video frames from candidate UI
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class FrameController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<FrameController> _logger;

    public FrameController(IMediator mediator, ILogger<FrameController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    /// <summary>
    /// Upload a video frame for AI analysis
    /// </summary>
    /// <param name="file">Frame image file</param>
    /// <returns>Processing result</returns>
    [HttpPost("upload")]
    public async Task<IActionResult> UploadFrame(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("No frame data received");
        }

        try
        {
            // Read frame data
            using var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);
            var frameData = memoryStream.ToArray();

            _logger.LogInformation("Received frame: {Size} bytes", frameData.Length);

            // Send command to MediatR
            var result = await _mediator.Send(new ProcessFrameCommand
            {
                FrameData = frameData,
                Timestamp = DateTime.UtcNow
            });

            if (result.Success)
            {
                return Ok(new { message = result.Message });
            }

            return StatusCode(500, new { message = result.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading frame");
            return StatusCode(500, new { message = "Internal server error" });
        }
    }

    /// <summary>
    /// Health check endpoint
    /// </summary>
    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new { status = "healthy", timestamp = DateTime.UtcNow });
    }
}
