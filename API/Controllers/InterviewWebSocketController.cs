using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Net.WebSockets;
using MediatR;
using Application.Interviews.Commands.ProcessFrame;

namespace API.Controllers;

[ApiExplorerSettings(GroupName = "Assessment")]
[Authorize]
[ApiController]
[Route("api/interviews")]
public class InterviewWebSocketController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<InterviewWebSocketController> _logger;

    public InterviewWebSocketController(IMediator mediator, ILogger<InterviewWebSocketController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    [HttpGet("{interviewId}/stream")]
    public async Task StreamFrames(string interviewId)
    {
        if (!HttpContext.WebSockets.IsWebSocketRequest)
        {
            HttpContext.Response.StatusCode = StatusCodes.Status400BadRequest;
            await HttpContext.Response.WriteAsync("WebSocket connection required");
            return;
        }

        using var webSocket = await HttpContext.WebSockets.AcceptWebSocketAsync();
        _logger.LogInformation("WebSocket connection established for interview {InterviewId}", interviewId);

        await HandleWebSocketConnection(webSocket, interviewId);
    }

    private async Task HandleWebSocketConnection(WebSocket webSocket, string interviewId)
    {
        var buffer = new byte[1024 * 1024]; // 1MB buffer for JPEG frames
        var frameBuffer = new MemoryStream();

        try
        {
            while (webSocket.State == WebSocketState.Open)
            {
                var result = await webSocket.ReceiveAsync(
                    new ArraySegment<byte>(buffer),
                    CancellationToken.None
                );

                if (result.MessageType == WebSocketMessageType.Close)
                {
                    _logger.LogInformation("Client requested close for interview {InterviewId}", interviewId);
                    await webSocket.CloseAsync(
                        WebSocketCloseStatus.NormalClosure,
                        "Closing",
                        CancellationToken.None
                    );
                    break;
                }

                // Accumulate frame data
                frameBuffer.Write(buffer, 0, result.Count);

                // If this is the end of the message, process the frame
                if (result.EndOfMessage)
                {
                    var frameData = frameBuffer.ToArray();

                    _logger.LogDebug("Received frame for interview {InterviewId}, size: {Size} bytes",
                        interviewId, frameData.Length);

                    // Process frame via MediatR (same as before)
                    try
                    {
                        await _mediator.Send(new ProcessFrameCommand
                        {
                            InterviewId = Guid.Parse(interviewId),
                            FrameData = frameData
                        });

                        // Send acknowledgment back to client
                        var ackMessage = System.Text.Encoding.UTF8.GetBytes("ACK");
                        if (webSocket.State == WebSocketState.Open)
                        {
                            await webSocket.SendAsync(
                                new ArraySegment<byte>(ackMessage),
                                WebSocketMessageType.Text,
                                true,
                                CancellationToken.None
                            );
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Error processing frame for interview {InterviewId}", interviewId);
                        // Continue receiving frames even if one fails
                    }

                    // Clear buffer for next frame
                    frameBuffer.SetLength(0);
                }
            }
        }
        catch (WebSocketException ex)
        {
            _logger.LogError(ex, "WebSocket error for interview {InterviewId}", interviewId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error in WebSocket handler for interview {InterviewId}", interviewId);
        }
        finally
        {
            frameBuffer.Dispose();
            _logger.LogInformation("WebSocket connection closed for interview {InterviewId}", interviewId);
        }
    }
}
