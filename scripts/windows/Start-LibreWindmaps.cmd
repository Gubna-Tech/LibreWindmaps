@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
if not "%~1"=="" goto console

where pyw.exe >nul 2>nul
if not errorlevel 1 (
    start "" pyw.exe -3 "%CD%\LibreWindmaps.py"
    exit /b 0
)
where pythonw.exe >nul 2>nul
if not errorlevel 1 (
    start "" pythonw.exe "%CD%\LibreWindmaps.py"
    exit /b 0
)

:console
where py.exe >nul 2>nul
if not errorlevel 1 (
    py -3 "%CD%\LibreWindmaps.py" %*
) else (
    python "%CD%\LibreWindmaps.py" %*
)
set "result=%ERRORLEVEL%"
if not "%result%"=="0" (
    echo LibreWindmaps could not start. See the error above.
    pause
)
exit /b %result%
