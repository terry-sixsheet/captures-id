@echo off
rem Double-click to open the CAPTURES ID local app (Next.js) in your browser.
rem First run installs packages (needs internet once). Keep this window open while you use it; close it to stop.
cd /d "%~dp0web"
if not exist node_modules call npm install
start "" http://localhost:3000
call npm run dev
if errorlevel 1 (
  echo.
  echo Could not start. Is Node installed, or is the app already running in another window?
  pause
)
