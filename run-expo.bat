@echo off
setlocal
cd /d "%~dp0"

if not exist "mobile\node_modules\expo\bin\cli" (
  call npm ci --prefix mobile
  if errorlevel 1 goto failed
)

call npm run expo:android
if errorlevel 1 goto failed
exit /b 0

:failed
pause
exit /b 1
