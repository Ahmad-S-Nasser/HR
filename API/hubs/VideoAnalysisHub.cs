using Application.Interviews.Notifications.FrameAnalyzed;
using Microsoft.AspNetCore.SignalR;

namespace API.Hubs;

/// <summary>
/// SignalR Hub for real-time video analysis updates
/// </summary>
public class VideoAnalysisHub : Hub
{
    private readonly ILogger<VideoAnalysisHub> _logger;

    public VideoAnalysisHub(ILogger<VideoAnalysisHub> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Join a specific interview room to receive analysis updates
    /// </summary>
    /// <param name="interviewId">ID of the interview to monitor</param>
    public async Task JoinInterviewRoom(Guid interviewId)
    {
        var roomName = $"interview_{interviewId}";
        await Groups.AddToGroupAsync(Context.ConnectionId, roomName);
        
        _logger.LogInformation("Client {ConnectionId} joined interview room {RoomName}", 
            Context.ConnectionId, roomName);
        
        await Clients.Caller.SendAsync("JoinedRoom", new { interviewId, roomName });
    }

    /// <summary>
    /// Leave a specific interview room
    /// </summary>
    /// <param name="interviewId">ID of the interview room to leave</param>
    public async Task LeaveInterviewRoom(Guid interviewId)
    {
        var roomName = $"interview_{interviewId}";
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomName);
        
        _logger.LogInformation("Client {ConnectionId} left interview room {RoomName}", 
            Context.ConnectionId, roomName);
        
        await Clients.Caller.SendAsync("LeftRoom", new { interviewId, roomName });
    }

    /// <summary>
    /// Called when a client connects
    /// </summary>
    public override async Task OnConnectedAsync()
    {
        _logger.LogInformation("Client connected: {ConnectionId}", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    /// <summary>
    /// Called when a client disconnects
    /// </summary>
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        if (exception != null)
        {
            _logger.LogWarning(exception, "Client disconnected with error: {ConnectionId}", Context.ConnectionId);
        }
        else
        {
            _logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
        }
        
        await base.OnDisconnectedAsync(exception);
    }
}
