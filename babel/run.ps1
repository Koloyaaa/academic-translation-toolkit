$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$venvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path -LiteralPath $venvPython)) {
    throw '尚未安装 Babel 组件。请先双击“Babel 启动.bat”完成安装，或运行 .\install.ps1。'
}

& $venvPython (Join-Path $PSScriptRoot "app.py")
