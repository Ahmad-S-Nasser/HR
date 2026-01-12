@echo off
echo ===============================================
echo   Setting up Python Virtual Environment (VPS)
echo ===============================================

echo 1. Creating virtual environment 'venv' in current directory...
py -m venv venv

echo 2. Upgrading pip...
venv\Scripts\python -m pip install --upgrade pip

echo 3. Installing HR Service Requirements...
if exist "%~dp0HR\requirements.txt" (
    venv\Scripts\pip install -r "%~dp0HR\requirements.txt"
) else (
    echo [WARNING] HR\requirements.txt not found. Skipping.
)

echo 4. Installing Video AI Service Requirements...
if exist "%~dp0VideoAIAnalysis\PythonAI\requirements.txt" (
    venv\Scripts\pip install -r "%~dp0VideoAIAnalysis\PythonAI\requirements.txt"
) else (
    echo [WARNING] VideoAIAnalysis\PythonAI\requirements.txt not found. Skipping.
)

echo.
echo ===============================================
echo   Setup Complete!
echo   Run 'start_python_services.bat' to start servers.
echo ===============================================
pause
