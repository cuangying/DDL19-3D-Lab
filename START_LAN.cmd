@echo off
cd /d "%~dp0"
echo Optional LAN server. Only use on your trusted private Wi-Fi.
echo Do not enable public access, port forwarding, or tunneling.
where py >nul 2>nul || (echo Python 3 required for optional LAN server. & pause & exit /b 1)
ipconfig
echo On your phone open http://YOUR-PC-LAN-IP:8190/DDL19-Offline.html
echo Press Ctrl+C to stop.
py -3 -m http.server 8190 --bind 0.0.0.0
pause
