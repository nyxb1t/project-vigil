@echo off
title VIGIL Frontend Dashboard
echo ======================================================================
echo   Starting VIGIL Frontend Dashboard (Vite on Port 5173)
echo ======================================================================
cd /d "%~dp0frontend"
call npm.cmd run dev
pause
