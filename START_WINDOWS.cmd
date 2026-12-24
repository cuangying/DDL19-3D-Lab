@echo off
cd /d "%~dp0"
if not exist "DDL19-Offline.html" (echo Missing DDL19-Offline.html & pause & exit /b 1)
start "" "%~dp0DDL19-Offline.html"
