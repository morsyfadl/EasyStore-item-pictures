@echo off
title Item Pictures - make a signed version
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0sign.ps1"
echo.
pause
