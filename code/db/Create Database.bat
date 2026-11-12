@echo off
rem Creates the CAPTURES ID database user + database on the local PostgreSQL 18.
rem You will be asked for the "postgres" superuser password (set when PostgreSQL was installed).
cd /d "%~dp0"
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -d postgres -f create-db.sql
if errorlevel 1 (
  echo.
  echo Something went wrong. If it says the role already exists, that is fine - the database is ready.
) else (
  echo.
  echo Done: user "captures" and database "captures_id" are ready.
)
pause
