@echo off
title Pet Manager Backend

echo ============================================
echo   Pet Manager Backend - Starting...
echo ============================================
echo.

cd /d "%~dp0"

REM Check Java
where java >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java not found! Please install JDK 8+
    pause
    exit /b 1
)

echo [INFO] Java version:
java -version 2>&1 | findstr /i "version"
echo.

echo [INFO] Starting backend on port 8080...
echo.

java -jar "target\pet-manager-1.0.0.jar"

echo.
echo [INFO] Service stopped.
pause
