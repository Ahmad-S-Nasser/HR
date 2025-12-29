namespace Application.Services.SignalR;

/// <summary>
/// Service interface for SignalR broadcasting (defined in Application to avoid dependency on SignalR)
/// </summary>
public interface ISignalRBroadcastService
{
    /// <summary>
    /// Broadcasts a message to a specific group
    /// </summary>
    /// <param name="groupName">Name of the SignalR group</param>
    /// <param name="methodName">Method name to invoke on clients</param>
    /// <param name="data">Data to send</param>
    /// <param name="cancellationToken">Cancellation token</param>
    Task BroadcastToGroupAsync(string groupName, string methodName, object data, CancellationToken cancellationToken = default);
}
