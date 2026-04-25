@echo off
title WorkingPrototype ERP - Launcher
color 0A
echo.
echo  ======================================================
echo   WorkingPrototype ERP - Starting...
echo   .NET 8 API + React Frontend
echo  ======================================================
echo.
echo  Starting .NET API on http://localhost:5000 ...
echo  Starting React frontend on http://localhost:5173 ...
echo.

:: Start .NET API in a new window
start ".NET API" cmd /k "cd /d %~dp0backend && dotnet run"

:: Wait for .NET to boot
timeout /t 5 /nobreak >nul

:: Start React in a new window
start "React Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

:: Wait then open browser
timeout /t 4 /nobreak >nul
start http://localhost:5173

echo.
echo  Both servers started. Browser opening...
echo.
echo  API:      http://localhost:5000
echo  Swagger:  http://localhost:5000/swagger
echo  Frontend: http://localhost:5173
echo.
echo  Close this window anytime - servers run independently.
pause
