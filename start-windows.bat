@echo off
title KeyCraft server
cd /d "%~dp0backend"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed on this computer.
  echo Download the LTS version from https://nodejs.org , install it, then double-click this file again.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing the packages - first time only, needs internet...
  call npm install
  if errorlevel 1 (
    echo.
    echo npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo.
echo Starting KeyCraft. When it says "running", open http://localhost:3000 in your browser.
echo Close this window to stop the server.
echo.
call npm start

echo.
echo The server stopped. Scroll up to read the message above.
pause
