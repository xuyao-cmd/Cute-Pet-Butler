@echo off
chcp 65001 >nul
title 宠物管理后台 - http://localhost:8080
cd /d "c:\Users\xy\Desktop\毕业设计\petbackend"

echo ================================
echo   宠物管理后端启动中...
echo   地址: http://localhost:8080
echo ================================
echo.
java -jar target\petbackend-1.0.0.jar
pause
