# Real-Time Video AI Analysis System

Complete implementation of a real-time video interview analysis system with AI processing.

## 🏗️ System Architecture

```
Candidate UI (React) → .NET 8 API → Python AI Server
                              ↓
                        SignalR Hub
                              ↓
                    Interviewer UI (React)
```

## 📁 Project Structure

```
VideoAIAnalysis/
├── PythonAI/                    # Python FastAPI AI Server
│   ├── ai_server.py
│   ├── requirements.txt
│   └── README.md
├── DotNetBackend/               # .NET 8 Web API
│   ├── Controllers/
│   ├── Features/
│   │   └── FrameProcessing/    # MediatR commands & handlers
│   ├── Hubs/
│   ├── Models/
│   ├── Services/
│   ├── Program.cs
│   └── DotNetBackend.csproj
├── ReactCandidate/              # Candidate UI
│   ├── src/
│   │   ├── CandidateUI.tsx
│   │   └── CandidateUI.css
│   └── package.json
└── ReactInterviewer/            # Interviewer UI
    ├── src/
    │   ├── InterviewerUI.tsx
    │   └── InterviewerUI.css
    └── package.json
```

## 🚀 Quick Start

### 1. Python AI Server

```bash
cd PythonAI
pip install -r requirements.txt
python ai_server.py
```

Server runs on: `http://localhost:8000`

### 2. .NET Backend

```bash
cd DotNetBackend
dotnet restore
dotnet run
```

API runs on: `https://localhost:7022`

### 3. React Candidate UI

```bash
cd ReactCandidate
npm install
npm run dev
```

UI runs on: `http://localhost:5173`

### 4. React Interviewer UI

```bash
cd ReactInterviewer
npm install
npm run dev
```

UI runs on: `http://localhost:5174`

## 🎯 Usage Flow

1. **Start all services** in the order above
2. **Open Interviewer UI** (`http://localhost:5174`) - Should show "Connected" status
3. **Open Candidate UI** (`http://localhost:5173`)
4. **Click "Start Camera"** - Allow camera permissions
5. **View real-time analytics** in Interviewer UI

## 🔧 Technical Details

### Data Flow

1. **Candidate UI**:
   - Captures camera via WebRTC
   - Extracts frames at 8 FPS using Canvas API
   - Sends JPEG blobs to .NET via HTTP POST

2. **.NET Backend**:
   - Receives frames via `FrameController`
   - Sends `ProcessFrameCommand` (MediatR)
   - `ProcessFrameCommandHandler` forwards to Python AI
   - Publishes `FrameAnalyzedEvent` (MediatR)
   - `FrameAnalyzedEventHandler` broadcasts via SignalR

3. **Python AI Server**:
   - Receives frame bytes
   - Decodes with OpenCV
   - Runs AI analysis (currently dummy data)
   - Returns JSON results

4. **Interviewer UI**:
   - Connects to SignalR Hub
   - Listens for `ReceiveAnalysis` events
   - Displays metrics in real-time

### AI Analysis (Dummy Data)

Currently returns:
- **faceDetected**: Boolean (75% true)
- **emotion**: String (happy, sad, angry, neutral, etc.)
- **attentionScore**: Number (0.0-1.0)
- **eyeContact**: Boolean
- **headPose**: String (center, left, right, up, down)
- **confidence**: Number (0.7-0.99)

### MediatR Architecture (.NET)

**Command Pattern**:
- `ProcessFrameCommand` → `ProcessFrameCommandHandler`

**Event Pattern**:
- `FrameAnalyzedEvent` → `FrameAnalyzedEventHandler`

This provides clean separation, easy testing, and extensibility.

## 🎨 UI Features

### Candidate UI
- Live camera preview
- Frame rate: 8 FPS
- Real-time stats (frames sent, last sent time)
- Modern gradient design
- Responsive layout

### Interviewer UI
- Real-time SignalR connection status
- 6 metric cards:
  - Face Detection
  - Emotion
  - Attention Score
  - Eye Contact
  - Head Pose
  - Frame Info
- Analysis history table (last 10)
- Color-coded metrics
- Auto-reconnection
- Premium dark blue theme

## 🔐 CORS Configuration

.NET backend allows:
- `http://localhost:5173` (Candidate)
- `http://localhost:5174` (Interviewer)

Modify in `Program.cs` if using different ports.

## 📝 Future Enhancements

Replace dummy AI with real models:

1. **Face Detection**: MediaPipe, MTCNN, RetinaFace
2. **Emotion Recognition**: DeepFace, FER
3. **Gaze Tracking**: Custom deep learning models
4. **Posture Analysis**: OpenPose, MediaPipe Pose
5. **Attention Metrics**: Custom LSTM/Transformer models

## ⚙️ Configuration

### Python AI Server
- Port: 8000 (change in `ai_server.py`)

### .NET Backend
- Port: 7022 (change in `launchSettings.json`)
- Python AI URL: `http://localhost:8000` (change in `Program.cs`)

### React Apps
- Candidate Port: 5173 (change in `vite.config.ts`)
- Interviewer Port: 5174 (change in `vite.config.ts`)
- API URL: Update `API_BASE_URL` in `CandidateUI.tsx`
- SignalR URL: Update `SIGNALR_HUB_URL` in `InterviewerUI.tsx`

## 🐛 Troubleshooting

### SignalR Connection Failed
- Ensure .NET backend is running on HTTPS
- Check CORS configuration
- Verify SignalR URL in `InterviewerUI.tsx`

### Camera Access Denied
- Grant browser permissions
- Use HTTPS in production
- Check browser console for errors

### Frames Not Sending
- Check .NET backend logs
- Verify API endpoint URL
- Test with Swagger (`https://localhost:7022/swagger`)

### Python Server Errors
- Ensure all dependencies installed
- Check OpenCV installation
- Verify port 8000 is available

## 📊 Performance

- **Frame Rate**: 8 FPS (adjustable)
- **Frame Size**: ~640x480 (adjustable)
- **JPEG Quality**: 80% (adjustable)
- **Latency**: ~100-300ms (network dependent)

## 🛡️ Security Notes

⚠️ **Development Mode**: Current configuration is for local development only.

For production:
- Configure specific CORS origins
- Use HTTPS everywhere
- Add authentication/authorization
- Implement rate limiting
- Validate all inputs
- Secure WebSocket connections

## 📄 License

This is a development implementation. Customize as needed for your use case.

## 🤝 Support

For issues or questions:
1. Check browser console logs
2. Check .NET backend logs
3. Check Python server logs
4. Verify all services are running
5. Test each component individually

---

**Built with**: React, TypeScript, .NET 8, FastAPI, SignalR, WebRTC, OpenCV, MediatR
