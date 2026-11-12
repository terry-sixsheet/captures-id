@echo off
rem Double-click to open the CAPTURES ID design viewer in your browser.
rem Keep this window open while you use it; close it to stop.
cd /d "%~dp0"
start "" http://localhost:4173
node docs\design\tools\play.js 4173
if errorlevel 1 (
  echo.
  echo Could not start. Is Node installed, or is the viewer already running in another window?
  pause
)
