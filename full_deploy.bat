@echo off
setlocal enabledelayedexpansion

:: =====================================================================
:: HireMeAI Full CI/CD Deployment Script
:: =====================================================================

:: Configuration - CHANGE THESE AS NEEDED
set DEPLOY_PATH=C:\inetpub\wwwroot\HireMeAI
set IIS_SITE_NAME=HireMeAI
set IIS_PORT=80
set REPO_URL=https://github.com/3abdeen/HireMeAI.git
set BUILD_CONFIG=Release
set PUBLISH_DIR=%~dp0publish_output

echo [1/5] Synchronizing Repository...
if not exist ".git" (
    echo Repo not found. Cloning...
    git clone %REPO_URL% .
) else (
    echo Pulling latest changes...
    git pull origin main
)

echo.
echo [2/5] Restoring and Building .NET Solution...
dotnet restore ai.sln
if %ERRORLEVEL% neq 0 (
    echo Error: Restore failed.
    exit /b %ERRORLEVEL%
)

dotnet build ai.sln --configuration %BUILD_CONFIG%
if %ERRORLEVEL% neq 0 (
    echo Error: Build failed.
    exit /b %ERRORLEVEL%
)

echo.
echo [3/5] Publishing Project (includes React Build)...
if exist "%PUBLISH_DIR%" rd /s /q "%PUBLISH_DIR%"
dotnet publish API/API.csproj -c %BUILD_CONFIG% -o "%PUBLISH_DIR%"
if %ERRORLEVEL% neq 0 (
    echo Error: Publish failed.
    exit /b %ERRORLEVEL%
)

echo.
echo [4/5] Deploying to IIS Path: %DEPLOY_PATH%...
powershell -Command "& { ^
    Import-Module WebAdministration; ^
    if (!(Test-Path -Path '%DEPLOY_PATH%')) { ^
        Write-Host 'Creating directory: %DEPLOY_PATH%'; ^
        New-Item -ItemType Directory -Path '%DEPLOY_PATH%' -Force; ^
    } ^
    if (Get-Website -Name '%IIS_SITE_NAME%' -ErrorAction SilentlyContinue) { ^
        Write-Host 'Stopping Site: %IIS_SITE_NAME%...'; ^
        Stop-Website -Name '%IIS_SITE_NAME%'; ^
        Start-Sleep -Seconds 2; ^
    } else { ^
        Write-Host 'Creating Site: %IIS_SITE_NAME% on port %IIS_PORT%...'; ^
        New-Website -Name '%IIS_SITE_NAME%' -PhysicalPath '%DEPLOY_PATH%' -Port %IIS_PORT% -Force; ^
    } ^
    Write-Host 'Copying files...'; ^
    Copy-Item -Path '%PUBLISH_DIR%\*' -Destination '%DEPLOY_PATH%' -Recurse -Force; ^
    Write-Host 'Starting Site: %IIS_SITE_NAME%...'; ^
    Start-Website -Name '%IIS_SITE_NAME%'; ^
}"

echo.
echo [5/5] Cleanup...
if exist "%PUBLISH_DIR%" rd /s /q "%PUBLISH_DIR%"

echo =====================================================================
echo DEPLOYMENT COMPLETE!
echo Site: %IIS_SITE_NAME%
echo Path: %DEPLOY_PATH%
echo Port: %IIS_PORT%
echo =====================================================================
pause
