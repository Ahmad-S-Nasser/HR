namespace Application.Services.SignalR;

/// <summary>
/// Service interface for SignalR broadcasting (defined in Application to avoid dependency on SignalR)
/// </summary>
public interface ISignalRBroadcastService
{
    /// <summary>
    /// Broadcasts a message to a specific group on a specific hub
    /// </summary>
    Task BroadcastToGroupAsync(string hubName, string groupName, string methodName, object data, CancellationToken cancellationToken = default);

    /// <summary>
    /// Broadcasts a message to a specific user on a specific hub
    /// </summary>
    Task BroadcastToUserAsync(string hubName, string userId, string methodName, object data, CancellationToken cancellationToken = default);
}
