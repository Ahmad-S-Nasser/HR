# .NET Backend

.NET 8 Web API with MediatR architecture for processing video frames and broadcasting analytics.

## Architecture

This backend uses **MediatR** for clean separation of concerns:

### Commands
- **ProcessFrameCommand**: Receives frame data from Candidate UI

### Command Handlers
- **ProcessFrameCommandHandler**: 
  - Forwards frame to Python AI Server
  - Publishes FrameAnalyzedEvent

### Events (Notifications)
- **FrameAnalyzedEvent**: Published when AI analysis completes

### Event Handlers
- **FrameAnalyzedEventHandler**: Broadcasts results via SignalR

## Project Structure

```
DotNetBackend/
├── Controllers/
│   └── FrameController.cs          # REST endpoint for frame upload
├── Features/
│   └── FrameProcessing/
│       ├── ProcessFrameCommand.cs  # MediatR command
│       ├── ProcessFrameCommandHandler.cs
│       ├── FrameAnalyzedEvent.cs   # MediatR notification
│       └── FrameAnalyzedEventHandler.cs
├── Hubs/
│   └── AnalysisHub.cs              # SignalR hub
├── Models/
│   └── AIAnalysisResult.cs         # Data model
├── Services/
│   └── PythonAIService.cs          # Python AI client
├── Program.cs                       # App configuration
└── appsettings.json                # Configuration
```

## Setup

1. Restore packages:
```bash
dotnet restore
```

2. Run the application:
```bash
dotnet run
```

3. Access Swagger UI:
```
https://localhost:7022/swagger
```

## Endpoints

### REST API
- `POST /api/frame/upload` - Upload video frame
- `GET /api/frame/health` - Health check

### SignalR Hub
- `/analysisHub` - WebSocket connection for real-time updates

## Configuration

### appsettings.json
```json
{
  "PythonAI": {
    "BaseUrl": "http://localhost:8000"
  }
}
```

### CORS
Modify `Program.cs` to add allowed origins:
```csharp
policy.WithOrigins("http://localhost:5173", "http://localhost:5174")
```

## Dependencies

- **MediatR** (12.2.0) - Command/query pattern
- **Microsoft.AspNetCore.SignalR** (1.1.0) - Real-time communication
- **Swashbuckle.AspNetCore** (6.5.0) - API documentation

## Testing

Test the frame upload endpoint:

```bash
curl -X POST https://localhost:7022/api/frame/upload \
  -F "file=@test-image.jpg"
```

## Extending

### Add New Analysis Types

1. Update `AIAnalysisResult` model
2. Update Python AI response
3. No changes needed to MediatR flow (automatic)

### Add Authentication

1. Add JWT authentication middleware
2. Protect controllers with `[Authorize]`
3. Configure SignalR authentication

### Add Database

1. Add Entity Framework Core
2. Create DbContext
3. Store analysis results
4. Add historical data endpoints
