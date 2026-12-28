@echo off
pwsh.exe -NoProfile -File "%~dp0run.ps1" -Practice
if errorlevel 1 pause
