@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
where py >nul 2>nul
if %errorlevel% equ 0 (
    py -3 LibreWindmaps.py --manage %*
) else (
    python LibreWindmaps.py --manage %*
)
set "result=%ERRORLEVEL%"
if "%~1"=="" pause
exit /b %result%
