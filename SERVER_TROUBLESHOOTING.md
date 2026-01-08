# Server Troubleshooting Guide - All Services Down

## Problem
All servers are down:
- ❌ Port 8000: API Server
- ❌ Port 8001: MCP Server  
- ❌ Port 8002: Video Analysis AI

## Troubleshooting Steps (Run on Server)

### Step 1: Check if any Python processes are running
```powershell
Get-Process | Where-Object {$_.ProcessName -like "*python*"}
```

If you see Python processes, they might be stuck. Kill them:
```powershell
Get-Process python | Stop-Process -Force
```

### Step 2: Check what's using the ports
```powershell
# Check port 8000
Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue

# Check port 8001
Get-NetTCPConnection -LocalPort 8001 -ErrorAction SilentlyContinue

# Check port 8002
Get-NetTCPConnection -LocalPort 8002 -ErrorAction SilentlyContinue
```

### Step 3: Start servers ONE AT A TIME to see errors

**Start API Server first:**
```powershell
cd C:\Websites\HR\HRAI
python api_server.py
```

Watch for errors in the console. Common issues:
- Missing dependencies
- Port already in use
- Python path issues
- Import errors

**If it starts successfully**, press `Ctrl+C` and continue to the next server.

**Start MCP Server:**
```powershell
python HR_server_Stream.py
```

**Start Video Analysis Server:**
```powershell
cd VideoAnalysis
python ai_server.py
```

### Step 4: Check for Missing Dependencies

If you see import errors, install missing packages:
```powershell
pip install fastapi uvicorn opencv-python numpy python-multipart websockets
```

### Step 5: Check Python Version
```powershell
python --version
```

Should be Python 3.7 or higher.

### Step 6: Look for Error Logs

Check if there are any log files in:
```powershell
dir C:\Websites\HR\HRAI\*.log
Get-Content C:\Websites\HR\HRAI\*.log -Tail 50
```

## Common Issues and Fixes

### Issue 1: "Address already in use"
**Solution:** Kill the process using that port
```powershell
$port = 8000  # Change to 8001 or 8002 as needed
$processId = (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue).OwningProcess
if ($processId) {
    Stop-Process -Id $processId -Force
}
```

### Issue 2: "ModuleNotFoundError"
**Solution:** Install the missing module
```powershell
pip install <module-name>
```

### Issue 3: Path Issues
**Solution:** Make sure you're in the correct directory
```powershell
cd C:\Websites\HR\HRAI
```

### Issue 4: ai_server.py not found
**Solution:** Check the file structure
```powershell
# If ai_server.py is in the root:
python ai_server.py

# If it's in VideoAnalysis folder:
python VideoAnalysis\ai_server.py
```

## Manual Startup (Recommended for Debugging)

Instead of using the batch file, start each server manually in separate PowerShell windows:

**Window 1 - API Server:**
```powershell
cd C:\Websites\HR\HRAI
python api_server.py
```

**Window 2 - MCP Server:**
```powershell
cd C:\Websites\HR\HRAI
python HR_server_Stream.py
```

**Window 3 - Video Analysis:**
```powershell
cd C:\Websites\HR\HRAI
python VideoAnalysis\ai_server.py
# OR if ai_server.py is in root:
python ai_server.py
```

## Testing After Startup

Once a server starts successfully, test it:

**Test API Server (8000):**
```powershell
Invoke-RestMethod http://localhost:8000/
```

**Test MCP Server (8001):**
```powershell
Invoke-RestMethod http://localhost:8001/
```

**Test Video Analysis (8002):**
```powershell
Invoke-RestMethod http://localhost:8002/
```

## Next Steps

1. Start servers manually (one at a time) to identify which one is failing
2. Share the error message you see
3. Once we identify the issue, we can fix it and update the batch file
