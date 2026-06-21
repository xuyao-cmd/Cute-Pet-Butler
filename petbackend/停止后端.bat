@echo off
chcp 65001 >nul
echo 正在停止后端...
taskkill /F /IM java.exe 2>nul
echo 已停止所有 Java 进程
pause
