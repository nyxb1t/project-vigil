@echo off
title VIGIL XGBoost ML Training
echo ======================================================================
echo   Training VIGIL XGBoost Spatio-Temporal Cash-Out Prediction Model
echo ======================================================================
cd /d "%~dp0ml_engine"
"C:\Users\KIIT\anaconda3\python.exe" train_xgboost.py
pause
