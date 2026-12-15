@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  echo Python 3 and the Windows py launcher are required. See README.md.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:8090/ in your browser.
py -3 -m http.server 8090 --bind 127.0.0.1
