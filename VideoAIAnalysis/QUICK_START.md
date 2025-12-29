# Quick Start Guide - Video Analysis UIs

## 📱 Accessing the React UIs

### Step 1: Install Dependencies (First Time Only)

**Candidate UI:**
```powershell
cd e:\AI\VideoAIAnalysis\ReactCandidate
npm install
```

**Interviewer UI:**
```powershell
cd e:\AI\VideoAIAnalysis\ReactInterviewer
npm install
```

---

### Step 2: Start the Applications

#### Option A: Start Both UIs Manually

**Terminal 1 - Candidate UI:**
```powershell
cd e:\AI\VideoAIAnalysis\ReactCandidate
npm run dev
```
**Access**: http://localhost:5173

**Terminal 2 - Interviewer UI:**
```powershell
cd e:\AI\VideoAIAnalysis\ReactInterviewer
npm run dev
```
**Access**: http://localhost:5174

#### Option B: Start Both with Single Command (Windows)

Create a file `start-uis.ps1` in `e:\AI\VideoAIAnalysis\`:
```powershell
# Start both React UIs in separate windows
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ReactCandidate; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ReactInterviewer; npm run dev"
```

Then run:
```powershell
cd e:\AI\VideoAIAnalysis
.\start-uis.ps1
```

---

## 🌐 Access URLs

| Application | URL | Port |
|------------|-----|------|
| Candidate UI | http://localhost:5173 | 5173 |
| Interviewer UI | http://localhost:5174 | 5174 |
| .NET Backend | https://localhost:7022 | 7022 |
| Python AI | http://localhost:8000 | 8000 |

---

## ✅ Complete Startup Checklist

### 1. Start Python AI Server
```powershell
cd e:\AI\VideoAIAnalysis\PythonAI
python ai_server.py
```
**Expected Output**: `Uvicorn running on http://0.0.0.0:8000`

### 2. Start .NET Backend
```powershell
cd e:\AI\API
dotnet run
```
**Expected Output**: `Now listening on: https://localhost:7022`

### 3. Start Candidate UI
```powershell
cd e:\AI\VideoAIAnalysis\ReactCandidate
npm run dev
```
**Expected Output**: 
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

### 4. Start Interviewer UI
```powershell
cd e:\AI\VideoAIAnalysis\ReactInterviewer
npm run dev
```
**Expected Output**:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5174/
```

---

## 🎯 Testing the Flow

1. **Open Candidate UI** (http://localhost:5173)
   - Click "Start Camera"
   - Allow camera permission
   - You should see your camera feed
   - Frames will automatically upload (~8 FPS)

2. **Open Interviewer UI** (http://localhost:5174)
   - SignalR should auto-connect
   - You'll see "Connected" status
   - Real-time analysis should appear as candidate sends frames

3. **Monitor Logs**:
   - Python AI terminal: Shows frame analysis requests
   - .NET Backend: Shows frame processing and SignalR broadcasts
   - Browser console: Shows SignalR messages

---

## 🔧 Troubleshooting

### Candidate UI Not Sending Frames
- **Error**: "Failed to upload frame"
- **Fix**: Ensure .NET backend is running on https://localhost:7022
- **Check**: Browser console for errors

### Interviewer UI Not Receiving Updates
- **Error**: "Disconnected" status
- **Fix**: 
  1. Check .NET backend is running
  2. Check SignalR hub is mapped: `/videoAnalysisHub`
  3. Browser console for connection errors

### Camera Not Accessible
- **Error**: "Camera permission denied"
- **Fix**: 
  1. Allow camera in browser settings
  2. Use HTTPS or localhost (HTTP cameras work on localhost only)

### Port Already in Use
- **Error**: "Port 5173 is already in use"
- **Fix**: 
  ```powershell
  # Find process using port
  netstat -ano | findstr :5173
  # Kill process (replace PID)
  taskkill /PID <PID> /F
  ```

---

## 📝 Notes

- **Camera Access**: Only works on `localhost` or `https://`
- **SignalR**: Auto-reconnects if connection drops
- **Frame Rate**: Candidate sends ~8 frames per second
- **Interview ID**: Currently uses default GUID in UI code (update for real interviews)

---

Ready to test! Start all 4 components in order: Python AI → .NET Backend → Candidate UI → Interviewer UI
