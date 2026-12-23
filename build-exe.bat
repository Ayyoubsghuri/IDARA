@echo off
chcp 65001 >nul
cd /d "%~dp0"
title ORDO - build exe
where node >nul 2>nul
if errorlevel 1 (
  echo [ORDO] Node.js 20.19+ is required: https://nodejs.org
  pause
  exit /b 1
)
echo [ORDO] Installing build tools...
call npm install
if errorlevel 1 (
  pause
  exit /b 1
)
echo [ORDO] Building ORDO.exe ...
call npm run dist:win
if errorlevel 1 (
  pause
  exit /b 1
)
echo.
echo [ORDO] Done:
echo    release\ORDO-Setup-1.0.0.exe     (installer: Start menu + desktop shortcut)
echo    release\ORDO-1.0.0-portable.exe  (single file, no installation)
explorer release
pause
