
$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

# Verify local configuration
if (-not (Test-Path ".env")) {
    Write-Host "Missing .env file." -ForegroundColor Red
    exit 1
}

# Ensure PostgreSQL is running
docker compose up -d --wait

if ($LASTEXITCODE -ne 0) {
    exit 1
}

# Run backend tests
Write-Host "Running backend tests..." -ForegroundColor Cyan

Push-Location backend

try {
    .\mvnw.cmd test

    if ($LASTEXITCODE -ne 0) {
        throw "Backend tests failed."
    }
}
finally {
    Pop-Location
}

# Verify frontend build and lint
Write-Host "Checking frontend..." -ForegroundColor Cyan

Push-Location frontend

try {
    npm run build

    if ($LASTEXITCODE -ne 0) {
        throw "Frontend build failed."
    }

    npm run lint

    if ($LASTEXITCODE -ne 0) {
        throw "Frontend lint check failed."
    }
}
finally {
    Pop-Location
}

Write-Host "All checks passed." -ForegroundColor Green
