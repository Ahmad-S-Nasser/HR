# Video Analysis Service Deployment Instructions

## Problem
The Video Analysis AI server is **NOT running** on `hxl.global`. The service on port 8000 is a different application (jobs/HR API).

## Solution: Deploy the Video Analysis Service

### Option 1: Manual Deployment (Recommended)

1. **SSH into your server**:
   ```bash
   ssh your_username@hxl.global
   ```

2. **Create a directory for the service**:
   ```bash
   mkdir -p /var/www/video-analysis
   cd /var/www/video-analysis
   ```

3. **Upload the `ai_server.py` file** from your local machine:
   ```bash
   # From your local Windows machine (PowerShell):
   scp d:\Sources\AI\HR\VideoAnalysis\ai_server.py your_username@hxl.global:/var/www/video-analysis/
   ```

4. **Install Python dependencies** on the server:
   ```bash
   pip3 install fastapi uvicorn opencv-python-headless numpy python-multipart
   ```

5. **Run the service on port 8002**:
   ```bash
   # Test run (foreground):
   python3 ai_server.py
   
   # OR run in background with nohup:
   nohup python3 ai_server.py > video_analysis.log 2>&1 &
   
   # OR use screen:
   screen -S video-analysis
   python3 ai_server.py
   # Press Ctrl+A, then D to detach
   ```

6. **Verify it's running**:
   ```bash
   curl http://localhost:8002/
   # Should return: {"status":"running","service":"Video AI Analysis Server","version":"1.0.0"}
   ```

7. **Open firewall port 8002** (if needed):
   ```bash
   sudo ufw allow 8002/tcp
   # OR for iptables:
   sudo iptables -A INPUT -p tcp --dport 8002 -j ACCEPT
   ```

### Option 2: Use Systemd Service (Production)

Create a systemd service file for auto-restart:

```bash
sudo nano /etc/systemd/system/video-analysis.service
```

Add this content:
```ini
[Unit]
Description=Video Analysis AI Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/video-analysis
ExecStart=/usr/bin/python3 /var/www/video-analysis/ai_server.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable video-analysis
sudo systemctl start video-analysis
sudo systemctl status video-analysis
```

### Option 3: Run on Port 8000 (If Port 8002 is Blocked)

If you can't open port 8002, modify the service to run on a different port or use a reverse proxy.

## Testing After Deployment

1. **Health check**:
   ```bash
   curl http://hxl.global:8002/
   ```

2. **Test analyze-frame endpoint**:
   ```bash
   curl -X POST http://hxl.global:8002/analyze-frame -F "file=@test-image.jpg"
   ```

3. **Update your appsettings.json** to use the correct URL:
   ```json
   "VideoAnalysis": {
     "PythonAIBaseUrl": "http://hxl.global:8002",
     "TimeoutSeconds": 30
   }
   ```

## Troubleshooting

- **Check if service is running**: `ps aux | grep ai_server`
- **Check logs**: `tail -f /var/www/video-analysis/video_analysis.log`
- **Check port**: `netstat -tulpn | grep 8002`
- **Test locally on server**: `curl http://localhost:8002/`
- **Check firewall**: `sudo ufw status` or `sudo iptables -L`

## Current Status

❌ Service is NOT deployed on `hxl.global:8002`
✅ Local file ready: `d:\Sources\AI\HR\VideoAnalysis\ai_server.py`
✅ Port configured: 8002
