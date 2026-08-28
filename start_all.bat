@echo off
title VIGIL Platform Master Launcher
echo ======================================================================
echo   Launching VIGIL Fullstack Platform (Backend + Frontend)
echo ======================================================================

echo 1. Starting Backend API Server (Port 5000)...
start "VIGIL Backend API" cmd /k "cd /d %~dp0backend && C:\Users\KIIT\anaconda3\python.exe app.py"

echo 2. Starting Frontend Dashboard (Vite UI)...
start "VIGIL Frontend" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

timeout /t 4 /nobreak >nul

echo 3. Opening Browser...
start http://localhost:5173

echo ======================================================================
echo   VIGIL Platform is running!
echo   - Backend:  http://127.0.0.1:5000/api/health
echo   - Frontend: http://localhost:5173
echo ======================================================================
pause
