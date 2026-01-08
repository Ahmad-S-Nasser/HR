# Configuration
$serverName = "hxl.global"
$remotePath = "C:\Websites\VideoAnalysis"
$localFile = "d:\Sources\AI\HR\VideoAnalysis\ai_server.py"

Write-Host "🚀 Deploying Video Analysis AI Server to $serverName" -ForegroundColor Green

# Test connectivity
Write-Host "🔍 Testing connection to $serverName..." -ForegroundColor Yellow
if (Test-Connection -ComputerName $serverName -Count 1 -Quiet) {
    Write-Host "✅ Server is reachable" -ForegroundColor Green
} else {
    Write-Host "❌ Cannot reach server" -ForegroundColor Red
    exit 1
}

# Copy file (requires admin share access or mapped drive)
Write-Host "📦 Copying file to \\$serverName\C$\Websites\VideoAnalysis\..." -ForegroundColor Yellow

try {
    # Create directory if it doesn't exist
    $remoteDir = "\\$serverName\C$\Websites\VideoAnalysis"
    if (-not (Test-Path $remoteDir)) {
        New-Item -ItemType Directory -Path $remoteDir -Force | Out-Null
        Write-Host "📁 Created directory: $remoteDir" -ForegroundColor Cyan
    }
    
    # Copy the file
    Copy-Item $localFile $remoteDir -Force
    Write-Host "✅ File copied successfully!" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Failed to copy file: $_" -ForegroundColor Red
    Write-Host "💡 Try using Remote Desktop to copy the file manually" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "📋 Next steps to run on the server ($serverName):" -ForegroundColor Cyan
Write-Host "  1. RDP to $serverName or use PowerShell remoting" -ForegroundColor White
Write-Host "  2. cd $remotePath" -ForegroundColor White
Write-Host "  3. pip install fastapi uvicorn opencv-python numpy python-multipart" -ForegroundColor White
Write-Host "  4. python ai_server.py" -ForegroundColor White
Write-Host "  5. Test: Invoke-RestMethod http://localhost:8002/" -ForegroundColor White
Write-Host ""
Write-Host "🔥 Configure Windows Firewall:" -ForegroundColor Cyan
Write-Host "  New-NetFirewallRule -DisplayName 'Video Analysis AI' -Direction Inbound -LocalPort 8002 -Protocol TCP -Action Allow" -ForegroundColor White
Write-Host ""
Write-Host "🧪 Test from your local machine:" -ForegroundColor Cyan
Write-Host "  Invoke-RestMethod http://hxl.global:8002/" -ForegroundColor White
