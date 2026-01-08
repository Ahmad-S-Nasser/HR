@echo off
REM Start all HR application servers

echo Starting MCP Server on port 8001...
start "MCP Server" python HR_server_Stream.py

echo Waiting for MCP server to initialize...
timeout /t 3 /nobreak >nul

echo Starting API Server on port 8000...
start "API Server" python api_server.py

echo Waiting for API server to initialize...
timeout /t 2 /nobreak >nul

echo Starting Video Analysis AI Server on port 8002...
start "Video Analysis AI" python VideoAnalysis\ai_server.py

echo.
echo ==========================================
echo All servers are starting!
echo ==========================================
echo MCP Server:           Running on port 8001
echo API Server:           Running on port 8000
echo Video Analysis AI:    Running on port 8002
echo.
echo Check the separate windows for each server
echo Close the windows to stop the servers
echo ==========================================
pause
