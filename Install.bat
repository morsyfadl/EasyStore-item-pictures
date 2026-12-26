@echo off
title Item Pictures - install
if not exist "%~dp0setup\install.ps1" goto extract
if not exist "%~dp0app\server.ps1" goto extract
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup\install.ps1"
if errorlevel 1 pause
exit /b
:extract
echo Please extract the whole zip first (right click, Extract All), then open Install again.
pause
