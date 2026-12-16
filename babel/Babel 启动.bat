@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
  echo 首次启动需要安装 Babel 组件，请保持网络连接。
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
  if errorlevel 1 (
    echo.
    echo 安装失败。请查看上方提示后重试。
    pause
    exit /b 1
  )
)

".venv\Scripts\python.exe" app.py
echo.
pause
