# Video Analysis Service - Windows Server Deployment

## Problem
The Video Analysis AI server is **NOT running** on `hxl.global` (Windows Server). The service on port 8000 is a different application.

## Solution: Deploy to Windows Server

### Step 1: Access the Remote Server

Use **Remote Desktop** to connect to `hxl.global` or use PowerShell remoting:

```powershell
# Option A: Remote Desktop
mstsc /v:hxl.global

# Option B: PowerShell Remoting (if enabled)
Enter-PSSession -ComputerName hxl.global -Credential (Get-Credential)
```

### Step 2: Copy the File to the Server

**From your local machine** (PowerShell):

```powershell
# Using RDP: Just copy-paste the file through Remote Desktop clipboard

# OR using file share (if available):
Copy-Item "d:\Sources\AI\HR\VideoAnalysis\ai_server.py" "\\hxl.global\C$\Websites\VideoAnalysis\" -Force

# OR using SCP (if OpenSSH is installed):
scp d:\Sources\AI\HR\VideoAnalysis\ai_server.py username@hxl.global:C:\Websites\VideoAnalysis\
```

### Step 3: Install Python Dependencies on the Server

**On the remote server** (in PowerShell or CMD):

```powershell
# Navigate to the directory
cd C:\Websites\VideoAnalysis

# Install dependencies
pip install fastapi uvicorn opencv-python numpy python-multipart
```

### Step 4: Run the Service

**Option A: Run in PowerShell (for testing)**
```powershell
cd C:\Websites\VideoAnalysis
python ai_server.py
```

**Option B: Run as Background Process**
```powershell
# Start in a new PowerShell window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd C:\Websites\VideoAnalysis; python ai_server.py"
```

**Option C: Run as Windows Service (Recommended for Production)**

1. Install NSSM (Non-Sucking Service Manager):
   ```powershell
   # Download from https://nssm.cc/download
   # Or use Chocolatey:
   choco install nssm
   ```

2. Create the service:
   ```powershell
   nssm install VideoAnalysisAI "C:\Python313\python.exe" "C:\Websites\VideoAnalysis\ai_server.py"
   nssm set VideoAnalysisAI AppDirectory "C:\Websites\VideoAnalysis"
   nssm set VideoAnalysisAI DisplayName "Video Analysis AI Server"
   nssm set VideoAnalysisAI Description "AI-powered video frame analysis service"
   nssm set VideoAnalysisAI Start SERVICE_AUTO_START
   ```

3. Start the service:
   ```powershell
   nssm start VideoAnalysisAI
   
   # Check status:
   nssm status VideoAnalysisAI
   
   # View logs:
   Get-Content "C:\Websites\VideoAnalysis\video_analysis.log" -Wait
   ```

### Step 5: Configure Windows Firewall

```powershell
# Allow inbound traffic on port 8002
New-NetFirewallRule -DisplayName "Video Analysis AI" -Direction Inbound -LocalPort 8002 -Protocol TCP -Action Allow
```

### Step 6: Verify the Service

**On the server**:
```powershell
# Test locally
Invoke-RestMethod -Uri "http://localhost:8002/" -Method Get

# Should return:
# status  : running
# service : Video AI Analysis Server
# version : 1.0.0
```

**From your local machine**:
```powershell
Invoke-RestMethod -Uri "http://hxl.global:8002/" -Method Get
```

### Step 7: Test the Analyze Frame Endpoint

```powershell
# Create a test request
$imagePath = "C:\path\to\test-image.jpg"
$uri = "http://hxl.global:8002/analyze-frame"
$form = @{
    file = Get-Item -Path $imagePath
}
Invoke-RestMethod -Uri $uri -Method Post -Form $form
```

## Quick Deployment Script

Save this as `deploy_to_server.ps1`:

```powershell
# Configuration
$serverName = "hxl.global"
$remotePath = "C:\Websites\VideoAnalysis"
$localFile = "d:\Sources\AI\HR\VideoAnalysis\ai_server.py"

Write-Host "🚀 Deploying Video Analysis AI Server to $serverName" -ForegroundColor Green

# Copy file (requires admin share access)
Write-Host "📦 Copying file..." -ForegroundColor Yellow
Copy-Item $localFile "\\$serverName\C$\Websites\VideoAnalysis\" -Force

Write-Host "✅ File copied successfully!" -ForegroundColor Green
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "  1. RDP to $serverName"
Write-Host "  2. Run: cd $remotePath"
Write-Host "  3. Run: python ai_server.py"
Write-Host "  4. Test: curl http://localhost:8002/"
```

## Troubleshooting

### Check if Python is installed:
```powershell
python --version
```

### Check if service is running:
```powershell
Get-Process | Where-Object {$_.ProcessName -like "*python*"}
```

### Check which process is using port 8002:
```powershell
Get-NetTCPConnection -LocalPort 8002 | Select-Object -Property LocalAddress, LocalPort, State, OwningProcess
```

### Kill process on port 8002:
```powershell
$processId = (Get-NetTCPConnection -LocalPort 8002).OwningProcess
Stop-Process -Id $processId -Force
```

### View service logs (if using NSSM):
```powershell
Get-Content "C:\Websites\VideoAnalysis\video_analysis.log" -Tail 50
```

## Current Setup on Server

Based on your logs, the server appears to have:
- ✅ Python 3.13 installed
- ✅ FastAPI/Uvicorn running on port 8000 (different service)
- ✅ Port 8001 for MCP server
- ❌ Video Analysis service NOT running on port 8002

## Next Steps

1. Copy `ai_server.py` to the server
2. Install dependencies
3. Run the service on port 8002
4. Configure firewall
5. Test with Postman using: `http://hxl.global:8002/analyze-frame`
