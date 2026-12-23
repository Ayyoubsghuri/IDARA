@echo off
chcp 65001 >nul
cd /d "%~dp0"
title ORDO - setup

where node >nul 2>nul
if errorlevel 1 (
  echo [ORDO] Node.js 20.19+ is required.
  echo         Install it from https://nodejs.org  ^(or: winget install -e --id OpenJS.NodeJS.LTS^), then run setup.bat again.
  pause
  exit /b 1
)

where ollama >nul 2>nul
if errorlevel 1 if not exist "%LOCALAPPDATA%\Programs\Ollama\ollama.exe" (
  echo [ORDO] Ollama is not installed. Trying to install it with winget...
  winget install -e --id Ollama.Ollama --accept-source-agreements --accept-package-agreements
  if errorlevel 1 (
    echo [ORDO] Install Ollama from https://ollama.com/download then run setup.bat again.
    pause
    exit /b 1
  )
)

echo [ORDO] Installing the app dependencies...
call npm install
if errorlevel 1 (
  pause
  exit /b 1
)

node scripts\setup-model.mjs %*
if errorlevel 1 (
  pause
  exit /b 1
)

echo.
echo [ORDO] Setup complete. Double-click start.bat to launch ORDO.
pause
