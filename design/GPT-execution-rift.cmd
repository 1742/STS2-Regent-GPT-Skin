@echo off
setlocal
set "engine=F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64.exe"
if defined GODOT4 if exist "%GODOT4%" set "engine=%GODOT4%"
if not exist "%engine%" if exist "%~dp0godot.exe" set "engine=%~dp0godot.exe"
if not exist "%engine%" (
  where.exe godot.exe >nul 2>&1
  if errorlevel 1 (
    echo Godot 4.5.1 is required. Set GODOT4 to the engine executable.
    pause
    exit /b 1
  )
  set "engine=godot.exe"
)
set "theater=%~dp0..\tools\execution\rift\theater"
if not exist "%theater%\project.godot" (
  echo Missing preview project. Extract the full folder before running.
  pause
  exit /b 1
)
start "Lord" "%engine%" --path "%theater%" -- %*
