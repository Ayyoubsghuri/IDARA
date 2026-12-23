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

echo [ORDO] Installing the app dependencies...
call npm install
if errorlevel 1 (
  pause
  exit /b 1
)

echo.
echo [ORDO] Setup complete. Double-click start.bat to launch ORDO, then choose a model in the app:
echo         - Claude, ChatGPT or Grok with your API key, or
echo         - any model of Ollama on this computer, free: https://ollama.com/download
echo           Tip, with 24 GB of graphics memory: ollama pull qwen3.6:35b-a3b
pause
