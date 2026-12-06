@echo off
setlocal
cd /d "%~dp0"
set "PORT=8000"
set "MARKET_PY=.venv\Scripts\python.exe"

rem Reuse the running marketplace instead of starting a second server.
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 'http://127.0.0.1:8000/'; if ($r.Content.Contains('id='+[char]34+'product-grid'+[char]34)) { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
    start "" "http://127.0.0.1:8000/"
    exit /b 0
)

if not exist "%MARKET_PY%" (
    py -3 -c "import sys; assert sys.version_info >= (3,9)" >nul 2>nul
    if errorlevel 1 (
        for /d %%P in ("%LocalAppData%\Programs\Python\Python3*") do (
            if exist "%%P\python.exe" (
                "%%P\python.exe" -c "import sys; assert sys.version_info >= (3,9)" >nul 2>nul
                if not errorlevel 1 (
                    "%%P\python.exe" -m venv .venv
                    if errorlevel 1 goto failed
                    goto dependencies
                )
            )
        )
        python -c "import sys; assert sys.version_info >= (3,9)" >nul 2>nul
        if errorlevel 1 goto no_python
        python -m venv .venv
    ) else (
        py -3 -m venv .venv
    )
    if errorlevel 1 goto failed
)

:dependencies
"%MARKET_PY%" -c "import flask" >nul 2>nul
if errorlevel 1 (
    "%MARKET_PY%" -m pip install -r requirements.txt
    if errorlevel 1 goto failed
)

echo Open http://127.0.0.1:8000/ in your browser after the server starts.
echo Keep this window open while using the marketplace.
"%MARKET_PY%" server.py
if errorlevel 1 goto failed
exit /b 0

:no_python
echo Python 3.9 or later is required. Install Python and run this file again.
pause
exit /b 1

:failed
echo The marketplace could not start. Check the message above.
pause
exit /b 1
