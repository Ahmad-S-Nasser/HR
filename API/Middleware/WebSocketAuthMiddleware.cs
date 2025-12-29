namespace API.Middleware;

public class WebSocketAuthMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<WebSocketAuthMiddleware> _logger;

    public WebSocketAuthMiddleware(RequestDelegate next, ILogger<WebSocketAuthMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        if (context.WebSockets.IsWebSocketRequest)
        {
            // Extract token from query string for WebSocket connections
            var token = context.Request.Query["token"].ToString();

            if (!string.IsNullOrEmpty(token))
            {
                _logger.LogDebug("WebSocket: Setting Authorization header from query token");
                context.Request.Headers.Add("Authorization", $"Bearer {token}");
            }
            else
            {
                _logger.LogWarning("WebSocket: No token provided in query string");
            }
        }

        await _next(context);
    }
}
