@echo off
title VIGIL Platform Master Launcher
echo ======================================================================
echo   Launching VIGIL Fullstack Platform (Backend + Frontend)
echo ======================================================================
echo 1. Starting Backend API Server (Flask on Port 5000)...
start "VIGIL Backend API (Port 5000)" cmd /k "cd /d %~dp0backend && C:\Users\KIIT\anaconda3\python.exe app.py"

timeout /t 3 /nobreak >nul

echo 2. Starting Frontend Dashboard (Vite on Port 5173 / 3000)...
start "VIGIL Frontend (Vite UI)" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

echo ======================================================================
echo   VIGIL Platform is now booting!
echo   - Backend API: http://127.0.0.1:5000/api/health
echo   - Frontend UI: http://localhost:5173 or http://localhost:3000
echo ======================================================================
