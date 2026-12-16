$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    throw "没有找到 Python。请先安装 Python 3.10 或更高版本，然后重新运行本脚本。"
}

python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)"
if ($LASTEXITCODE -ne 0) {
    throw "Babel 需要 Python 3.10 或更高版本。"
}

$venvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path -LiteralPath $venvPython)) {
    Write-Host "正在为 Babel 创建独立的 Python 环境…"
    python -m venv (Join-Path $PSScriptRoot ".venv")
    if ($LASTEXITCODE -ne 0) {
        throw "无法创建 Python 环境。请检查 Python 安装后重试。"
    }
}

Write-Host "正在安装 Babel 所需组件…"
& $venvPython -m pip install -r (Join-Path $PSScriptRoot "requirements.txt")
if ($LASTEXITCODE -ne 0) {
    throw "组件安装未完成。请检查网络连接后重新运行本脚本。"
}

Write-Host "安装完成。双击“Babel 启动.bat”即可运行。"
