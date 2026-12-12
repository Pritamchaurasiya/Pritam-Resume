<#
.SYNOPSIS
Launch the unified Pritam Resume full-stack application (Django 5 ASGI + Next.js static export).
#>
param(
    [switch]$BuildFrontend,
    [int]$Port = 8000
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RootDir "backend"
$PortfolioDir = Join-Path $RootDir "Portfolio"
$OutDir = Join-Path $PortfolioDir "out"

if ($BuildFrontend -or -not (Test-Path $OutDir)) {
    Write-Host "Building Portfolio static export..." -ForegroundColor Cyan
    Push-Location $PortfolioDir
    try {
        npm run build
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    } finally {
        Pop-Location
    }
}

Push-Location $BackendDir
try {
    Write-Host "Applying migrations, seeding portfolio & syncing blog MDX..." -ForegroundColor Cyan
    python manage.py migrate --noinput
    python manage.py seed_portfolio
    python manage.py sync_blog_posts
    python manage.py collectstatic --noinput

    Write-Host "Starting Daphne ASGI server at http://127.0.0.1:$Port ..." -ForegroundColor Green
    daphne -b 127.0.0.1 -p $Port config.asgi:application
} finally {
    Pop-Location
}
