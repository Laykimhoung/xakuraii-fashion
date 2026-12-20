# XakuFashion — Start Django backend and React (Vite) frontend together.
# Usage: .\run.ps1

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $Root "backend"
$FrontendDir = Join-Path $Root "frontend"
$PythonExe = Join-Path $BackendDir "venv\Scripts\python.exe"

if (-not (Test-Path $PythonExe)) {
    Write-Error "Backend virtualenv not found at $PythonExe"
    exit 1
}

if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    Write-Error "Frontend node_modules not found. Run 'cd frontend; npm install' first."
    exit 1
}

Write-Host "Starting XakuFashion..." -ForegroundColor Cyan
Write-Host "  Backend API : http://127.0.0.1:8000" -ForegroundColor Gray
Write-Host "  Django Admin: http://127.0.0.1:8000/admin/" -ForegroundColor Gray
Write-Host "  Frontend    : http://localhost:5173" -ForegroundColor Gray
Write-Host "Press Ctrl+C to stop both servers.`n" -ForegroundColor Yellow

$BackendProc = $null
$FrontendProc = $null

try {
    $BackendProc = Start-Process -FilePath $PythonExe `
        -ArgumentList "manage.py", "runserver", "127.0.0.1:8000" `
        -WorkingDirectory $BackendDir `
        -NoNewWindow -PassThru

    $FrontendProc = Start-Process -FilePath "npm.cmd" `
        -ArgumentList "run", "dev" `
        -WorkingDirectory $FrontendDir `
        -NoNewWindow -PassThru

    while (-not $BackendProc.HasExited -and -not $FrontendProc.HasExited) {
        Start-Sleep -Milliseconds 400
    }
}
finally {
    Write-Host "`nStopping servers..." -ForegroundColor Yellow
    if ($BackendProc -and -not $BackendProc.HasExited) {
        Stop-Process -Id $BackendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($FrontendProc -and -not $FrontendProc.HasExited) {
        Stop-Process -Id $FrontendProc.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Stopped." -ForegroundColor Green
}
