@echo off
echo Starting Cypherd Wallet Application...
echo.

echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm start"

echo [2/2] Waiting 3 seconds then starting Frontend...
timeout /t 3 /nobreak > nul

start "Frontend Dev Server" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ Both servers are starting up!
echo.
echo Backend: http://localhost:4000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul
