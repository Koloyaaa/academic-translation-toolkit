$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    throw "没有找到 Python。请先安装 Python 3.10 或更高版本，再运行本脚本。"
}

python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)"
if ($LASTEXITCODE -ne 0) {
    throw "需要 Python 3.10 或更高版本。"
}

python -m pip install -r (Join-Path $PSScriptRoot "requirements.txt")
if ($LASTEXITCODE -ne 0) {
    throw "依赖安装未完成。请检查网络连接后重试。"
}

Write-Host "依赖已安装。现在运行 .\run.ps1 启动 Agent。"
