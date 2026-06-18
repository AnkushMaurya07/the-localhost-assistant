@echo off
echo Starting Local AI Workspace...
cd /d "%~dp0\.."
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)
if not exist ".next" (
  echo Building application...
  call npm run build
)
node scripts/start.js
pause
