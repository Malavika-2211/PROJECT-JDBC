@echo off
title TravelEase Full-Stack Launcher
cls
echo ================================================================
echo   TRAVEL-EASE: 1-CLICK FULL-STACK SYSTEM LAUNCHER               
echo   (React 18 + Vite + Jakarta Servlets 6.0 + MySQL 8.0)          
echo ================================================================
echo.

:: Detect root directory
set "ROOT_DIR=%~dp0"
if not exist "%ROOT_DIR%backend" (
    if exist "%ROOT_DIR%..\backend" (
        pushd "%ROOT_DIR%.."
        set "ROOT_DIR=%CD%\"
        popd
    ) else (
        set "ROOT_DIR=C:\Users\malav\.gemini\antigravity\scratch\travelease\"
    )
)

echo [INFO] Project directory: %ROOT_DIR%
echo.
echo [1/3] Launching Java Tomcat Backend (Port 8080)...
start "TravelEase Backend (Tomcat 8080)" cmd /k "cd /d "%ROOT_DIR%" && call run-backend.cmd"

echo [2/3] Launching React Vite Frontend (Port 5173)...
start "TravelEase Frontend (Vite 5173)" cmd /k "cd /d "%ROOT_DIR%" && call run-frontend.cmd"

echo.
echo [3/3] Waiting 6 seconds for backend and frontend to initialize...
timeout /t 6 /nobreak >nul

echo [INFO] Opening TravelEase Web App in your default browser...
start http://localhost:5173/

echo.
echo ================================================================
echo   TravelEase is now running!                                    
echo   - Web App UI:  http://localhost:5173/                         
echo   - Backend API: http://localhost:8080/travelease/api/trips     
echo ================================================================
echo.
echo Keep both the Backend and Frontend terminal windows OPEN while
echo browsing TravelEase. If you close them, localhost will disconnect.
echo.
echo Press any key to exit this launcher window (servers stay open)...
pause >nul
