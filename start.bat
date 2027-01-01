@echo off
title Whistle Quest - Magical Irish Woodland
cd /d "%~dp0"

echo ===================================================
echo   Whistle Quest - Magical Irish Woodland
echo   Starting local server at http://localhost:8080
echo   Keep this window open while playing!
echo ===================================================
echo.

start "" /b cmd /c "timeout /t 1 /nobreak >nul && start http://localhost:8080"

where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server 8080
    goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
    py -m http.server 8080
    goto :eof
)

echo Could not find Python. Please install Python or open with a local web server.
pause
