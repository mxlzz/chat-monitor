@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 server.py
  pause
  exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
  python server.py
  pause
  exit /b
)
echo Python no encontrado. No se instalo nada.
pause
