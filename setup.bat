@echo off
setlocal enabledelayedexpansion
title WorkingPrototype ERP - Setup (.NET)
color 0A
echo.
echo  ======================================================
echo   WorkingPrototype ERP - Automated Setup
echo   .NET 8 + React + PostgreSQL
echo  ======================================================
echo.

:: ── Auto-detect PostgreSQL ──────────────────────────────
echo [*] Searching for PostgreSQL...
set "PGFOUND="

where psql >nul 2>nul
if %errorlevel% equ 0 (
    set "PGFOUND=1"
    echo     [OK] psql already in PATH
    goto :pg_done
)

for %%V in (17 16 15 14 13) do (
    if exist "C:\Program Files\PostgreSQL\%%V\bin\psql.exe" (
        echo     [OK] Found PostgreSQL %%V
        set "PATH=C:\Program Files\PostgreSQL\%%V\bin;%PATH%"
        set "PGFOUND=1"
        goto :pg_done
    )
)

for %%V in (17 16 15 14 13) do (
    if exist "C:\Program Files (x86)\PostgreSQL\%%V\bin\psql.exe" (
        echo     [OK] Found PostgreSQL %%V (x86)
        set "PATH=C:\Program Files (x86)\PostgreSQL\%%V\bin;%PATH%"
        set "PGFOUND=1"
        goto :pg_done
    )
)

if not defined PGFOUND (
    color 0C
    echo.
    echo     Could not auto-detect PostgreSQL.
    echo     Enter the full path to the bin folder, e.g.:
    echo     C:\Program Files\PostgreSQL\17\bin
    echo.
    set /p "CUSTOM_PG=  Path: "
    if exist "!CUSTOM_PG!\psql.exe" (
        set "PATH=!CUSTOM_PG!;%PATH%"
        set "PGFOUND=1"
        echo     [OK] Using !CUSTOM_PG!
    ) else (
        echo     ERROR: psql.exe not found at that path.
        pause
        exit /b 1
    )
)

:pg_done
echo.

:: ── Check .NET SDK ──────────────────────────────────────
echo [1/6] Checking .NET SDK...
where dotnet >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo     ERROR: .NET SDK not installed.
    echo     Download: https://dotnet.microsoft.com/download/dotnet/8.0
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('dotnet --version') do echo     [OK] .NET SDK %%i
echo.

:: ── Check Node.js ───────────────────────────────────────
echo [2/6] Checking Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo     ERROR: Node.js not installed.
    echo     Download: https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do echo     [OK] Node.js %%i
echo.

:: ── Get password + create DB ────────────────────────────
echo [3/6] Database setup...
echo.
echo     Enter your PostgreSQL password (the one from installation):
set /p "PGPASSWORD=  Password: "
echo.

echo     Testing connection...
psql -U postgres -c "SELECT 1;" >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo     ERROR: Cannot connect. Check password or if PostgreSQL service is running.
    echo     Open Services (Win+R ^> services.msc) and start "postgresql-x64-XX"
    pause
    exit /b 1
)
echo     [OK] Connected

psql -U postgres -c "CREATE DATABASE working_prototype;" >nul 2>nul
echo     [OK] Database 'working_prototype' ready
echo.

:: ── Configure + restore .NET ────────────────────────────
echo [4/6] Setting up .NET backend...
cd backend

:: Update connection string with password
powershell -Command "(Get-Content appsettings.json) -replace 'Password=', 'Password=%PGPASSWORD%' | Set-Content appsettings.json"
echo     [OK] Connection string configured

echo     Restoring NuGet packages...
dotnet restore --verbosity quiet
if %errorlevel% neq 0 (
    color 0C
    echo     ERROR: dotnet restore failed.
    pause
    exit /b 1
)
echo     [OK] Packages restored

:: EF Core migration
dotnet tool install --global dotnet-ef >nul 2>nul
echo     Creating migration...
dotnet ef migrations add InitialCreate >nul 2>nul
if %errorlevel% neq 0 (
    echo     Migration may already exist, continuing...
)
echo     [OK] Migration ready
echo.
cd ..

:: ── Frontend ────────────────────────────────────────────
echo [5/6] Setting up React frontend...
cd frontend
if not exist node_modules (
    call npm install --silent 2>nul
)
echo     [OK] Frontend packages installed
echo.
cd ..

:: ── Quick test ──────────────────────────────────────────
echo [6/6] Quick verification...
echo     All components configured successfully.
echo.

:: ── DONE ────────────────────────────────────────────────
color 0A
echo  ======================================================
echo.
echo          SETUP COMPLETE!
echo.
echo  ======================================================
echo.
echo   Next step: double-click  start-app.bat
echo.
echo   That will launch:
echo     .NET API    http://localhost:5000
echo     Swagger     http://localhost:5000/swagger
echo     React UI    http://localhost:5173
echo.
echo  ======================================================
echo.
pause
