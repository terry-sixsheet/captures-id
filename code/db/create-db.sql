-- Run once as the postgres superuser (double-click "Create Database.bat" next to this file, or paste into pgAdmin).
-- Makes the app's own database user and database. Dev password only — matches web/.env.example.
CREATE ROLE captures WITH LOGIN PASSWORD 'captures';
CREATE DATABASE captures_id OWNER captures;
