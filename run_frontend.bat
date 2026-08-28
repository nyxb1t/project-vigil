@echo off
title VIGIL Command Dashboard Frontend
echo ======================================================================
echo   Starting VIGIL Command Dashboard Frontend (Vite)
echo ======================================================================
cd /d "%~dp0frontend"
call npm.cmd run dev
pause
