@echo off
cd /d "%~dp0"
where py >nul 2>nul || (echo Python 3 required for this optional server. Use START_WINDOWS.cmd instead. & pause & exit /b 1)
echo Open http://127.0.0.1:8190/ after the server starts.
echo Press Ctrl+C to stop.
py -3 -m http.server 8190 --bind 127.0.0.1
pause
