$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    throw "没有找到 Python。请先安装 Python 3.10 或更高版本，再运行 .\install.ps1。"
}

python app.py
