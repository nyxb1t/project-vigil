@echo off
title VIGIL Backend API
echo ======================================================================
echo   Starting VIGIL Predictive Intelligence Backend API (Port 5000)
echo   Indian Cyber Crime Coordination Centre (I4C) and NCRP Gateway
echo ======================================================================
cd /d "%~dp0backend"
"C:\Users\KIIT\anaconda3\python.exe" app.py
pause
