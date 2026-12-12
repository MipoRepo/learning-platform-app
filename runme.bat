@echo off
REM Knowvera - paikallinen kaynnistys (frontend + backend)
REM Tuplaklikkaus kaynnistaa backendin (FastAPI :8000) ja frontendin (Next.js :3000) omiin ikkunoihinsa.
cd /d %~dp0

echo Kaynnistetaan backend (FastAPI, http://127.0.0.1:8000)...
start "Knowvera backend" cmd /k "cd /d %~dp0backend && venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000"

echo Kaynnistetaan frontend (Next.js, http://localhost:3000)...
start "Knowvera frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Valmis. Avaa selain: http://localhost:3000
echo Backendin terveystarkistus: http://127.0.0.1:8000/api/health
echo.
pause
