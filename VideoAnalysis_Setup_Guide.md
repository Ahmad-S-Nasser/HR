# Video Analysis Service - Local Testing Guide

## Problem Identified
The remote service at `http://hxl.global:8002` is not responding (connection timeout).

## Solutions

### Option 1: Run Locally for Testing

1. **Update the port in the Python server** (if you want to use port 8002):
   - Edit `d:\Sources\AI\HR\VideoAnalysis\ai_server.py` line 178
   - Change: `uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")`
   - To: `uvicorn.run(app, host="0.0.0.0", port=8002, log_level="info")`

2. **OR Update your appsettings.json** to use port 8000:
   ```json
   "VideoAnalysis": {
     "PythonAIBaseUrl": "http://localhost:8000",
     "TimeoutSeconds": 30
   }
   ```

3. **Install dependencies** (if not already done):
   ```bash
   cd d:\Sources\AI\HR\VideoAnalysis
   pip install fastapi uvicorn opencv-python numpy python-multipart
   ```

4. **Run the server**:
   ```bash
   cd d:\Sources\AI\HR\VideoAnalysis
   python ai_server.py
   ```

5. **Test with curl**:
   ```bash
   curl http://localhost:8002/
   ```

### Option 2: Deploy to Remote Server

The service needs to be deployed and running on `hxl.global` (37.61.221.77):

1. **SSH into the server**
2. **Install Python dependencies**
3. **Run the service with systemd or screen**:
   ```bash
   uvicorn ai_server:app --host 0.0.0.0 --port 8002
   ```
4. **Ensure firewall allows port 8002**

### Option 3: Use Port 8000 on Remote

If the service is already running on port 8000 on the remote server, update your appsettings.json:
```json
"VideoAnalysis": {
  "PythonAIBaseUrl": "http://hxl.global:8000",
  "TimeoutSeconds": 30
}
```

## Testing Endpoints

Once the service is running, test with:

```bash
# Health check
curl http://localhost:8002/

# Analyze frame
curl -X POST http://localhost:8002/analyze-frame -F "file=@test-image.jpg"
```
