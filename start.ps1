<#
.SYNOPSIS
    One-command dev startup for the Nexa storefront (Windows PowerShell).

.DESCRIPTION
    Runs npm install on first run, warns if the API is not reachable,
    then starts the Vite dev server on port 5173.

.EXAMPLE
    .\start.ps1
    .\start.ps1 -Port 3000
#>

[CmdletBinding()]
param(
    [int]$Port = 5173,
    [switch]$Open
)

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

Write-Host ''
Write-Host '  Nexa Storefront' -ForegroundColor Cyan
Write-Host '  ---------------' -ForegroundColor DarkGray

# --- Require Node ---------------------------------------------------------
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host '  Node.js 18+ was not found on PATH. Install it from https://nodejs.org' -ForegroundColor Red
    exit 1
}

$nodeMajor = (& node --version).TrimStart('v').Split('.')[0] -as [int]
if ($nodeMajor -and $nodeMajor -lt 18) {
    Write-Host "  Node 18+ is required (found v$nodeMajor)." -ForegroundColor Red
    exit 1
}

# --- Install dependencies on first run ------------------------------------
if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules'))) {
    Write-Host '  Installing dependencies (first run, this takes a minute)...' -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) { Write-Host '  npm install failed.' -ForegroundColor Red; exit 1 }
}

# --- Check the API --------------------------------------------------------
$apiUp = $false
try {
    $response = Invoke-WebRequest -Uri 'http://localhost:8000/api/health' -TimeoutSec 3 -UseBasicParsing
    if ($response.StatusCode -eq 200) { $apiUp = $true }
}
catch { $apiUp = $false }

Write-Host ''
if ($apiUp) {
    Write-Host '  API    http://localhost:8000  (reachable)' -ForegroundColor Green
}
else {
    Write-Host '  API    http://localhost:8000  NOT REACHABLE' -ForegroundColor Yellow
    Write-Host '         The app will load, but every data view will show its error state.' -ForegroundColor DarkGray
    Write-Host '         Start the backend in another terminal:' -ForegroundColor DarkGray
    Write-Host '           cd ..\ep_backend ; .\start.ps1' -ForegroundColor DarkGray
}

Write-Host "  App    http://localhost:$Port" -ForegroundColor Green
Write-Host ''
Write-Host '  Demo accounts' -ForegroundColor DarkGray
Write-Host '    admin     admin@nexa.com / Admin@123' -ForegroundColor DarkGray
Write-Host '    customer  demo@nexa.com / Demo@123'   -ForegroundColor DarkGray
Write-Host ''
Write-Host '  Ctrl+C to stop.' -ForegroundColor DarkGray
Write-Host ''

if ($Open) {
    Start-Process "http://localhost:$Port"
}

npm run dev -- --port $Port --strictPort
