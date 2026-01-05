@echo off
echo ===============================================
echo   Setting up Python Virtual Environment (VPS)
echo ===============================================

echo 1. Creating virtual environment 'venv' in current directory...
python -m venv venv

echo 2. Upgrading pip...
venv\Scripts\python -m pip install --upgrade pip

echo 3. Installing HR Service Requirements...
venv\Scripts\pip install -r HR\requirements.txt

echo 4. Installing Video AI Service Requirements...
venv\Scripts\pip install -r VideoAIAnalysis\PythonAI\requirements.txt

echo.
echo ===============================================
echo   Setup Complete!
echo   Run 'start_python_services.bat' to start servers.
echo ===============================================
pause
