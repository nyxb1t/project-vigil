@echo off
title VIGIL Platform Master Launcher
echo ======================================================================
echo   Launching VIGIL Fullstack Platform (Backend + Frontend)
echo ======================================================================

echo 1. Starting Backend API Server (Port 5000)...
start "VIGIL Backend API" cmd /k "cd /d %~dp0backend && C:\Users\KIIT\anaconda3\python.exe app.py"

echo 2. Starting Frontend Dashboard (Next.js App on Port 3000)...
start "VIGIL Frontend" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

timeout /t 5 /nobreak >nul

echo 3. Opening Browser...
start http://localhost:3000/cases

echo ======================================================================
echo   VIGIL Platform is running!
echo   - Frontend Case Feed: http://localhost:3000/cases
echo   - GIS Risk Heatmap:   http://localhost:3000/heatmap
echo   - Backend ML API:     http://127.0.0.1:5000/api/health
echo ======================================================================
pause
