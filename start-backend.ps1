$ErrorActionPreference = 'Stop'

$projectRoot = $PSScriptRoot
$pythonPath = Join-Path $projectRoot '.venv\Scripts\python.exe'
$backendPath = Join-Path $projectRoot 'backend'

if (-not (Test-Path -LiteralPath $pythonPath -PathType Leaf)) {
    Write-Error 'Project Python environment is missing. Create it with: python -m venv .venv'
    exit 1
}

Set-Location -LiteralPath $projectRoot
& $pythonPath -m uvicorn backend.main:app --reload --reload-dir $backendPath --port 8000
