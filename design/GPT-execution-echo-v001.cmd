@echo off
setlocal
set "engine=F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64.exe"
if not exist "%engine%" set "engine=godot.exe"
start "Astra" "%engine%" --path "%~dp0..\tools\execution\settlement" res://echo/stage.tscn
