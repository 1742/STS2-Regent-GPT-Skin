@echo off
setlocal
pushd "%~dp0..\..\.." || exit /b 1
set "engine=F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64.exe"
if defined GODOT4 if exist "%GODOT4%" set "engine=%GODOT4%"
if not exist "%engine%" (
    where.exe godot.exe >nul 2>&1
    if errorlevel 1 (
        echo Godot 4.5 is required. Set GODOT4 to the Godot executable.
        goto failure
    )
    set "engine=godot.exe"
)
set "py=F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI\.venv\Scripts\python.exe"
if not exist "%py%" set "py=python.exe"
"%py%" -B tools\execution\settlement\echo\prepare.py
if errorlevel 1 goto failure
start "Astra" "%engine%" --path "%CD%\tools\execution\settlement" res://echo/stage.tscn
if errorlevel 1 goto failure
popd
exit /b 0
:failure
popd
pause
exit /b 1
