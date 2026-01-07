@echo off
echo Starting Python Services using LOCAL VENV...

:: Ensure venv exists
if not exist venv\Scripts\python.exe (
    echo Error: Virtual environment not found. 
    echo Please run setup_python_env.bat first.
    pause
    exit /b
)

echo 1. Starting HR MCP Server (Port 8001)...
start "HR MCP Server" cmd /k "cd /d "%~dp0HR" && ..\venv\Scripts\python HR_server_Stream.py"

echo 2. Starting HR API Server (Port 8000)...
start "HR API Server" cmd /k "cd /d "%~dp0HR" && ..\venv\Scripts\python api_server.py"

echo 3. Starting Video AI Server (Port 8002)...
start "Video AI Server" cmd /k "cd /d "%~dp0VideoAIAnalysis\PythonAI" && set PORT=8002 && ..\..\venv\Scripts\python ai_server.py"

echo Python Services Started.
