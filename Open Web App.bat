@echo off
rem Double-click to open the CAPTURES ID local app (Next.js) in your browser.
rem First run installs packages (needs internet once). Keep this window open while you use it; close it to stop.
cd /d "%~dp0code"
if not exist node_modules call npm install
if not exist .env copy .env.example .env
rem Database (local PostgreSQL 18): applies any new tables and refreshes the sample data. First time: run code\db\Create Database.bat once.
call npm run db:setup
if errorlevel 1 (
  echo.
  echo The database is not ready. Double-click code\db\Create Database.bat once, then open this again.
  pause
  exit /b 1
)
start "" http://localhost:3000
call npm run dev
if errorlevel 1 (
  echo.
  echo Could not start. Is Node installed, or is the app already running in another window?
  pause
)
