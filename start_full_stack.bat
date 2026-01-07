@echo off
echo ===========================================
echo   Starting HyrMe AI Full Stack on VPS
echo ===========================================

:: 1. Start Python Services in separate windows
echo Launching Python AI Services...
call "%~dp0start_python_services.bat"

:: 2. Start .NET Backend (which hosts the React Frontend)
echo.
echo Launching ASP.NET Core Backend (Port 7022/5000)...
start "ASP.NET Core API" cmd /k "cd /d "%~dp0API" && dotnet run"

echo.
echo ===========================================
echo   All services are launching.
echo   - HR API: Port 8000
echo   - HR MCP: Port 8001
echo   - Video AI: Port 8002
echo   - Web Portal: https://localhost:7022
echo ===========================================
pause
