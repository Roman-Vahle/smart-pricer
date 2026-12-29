
$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

# Verify local configuration
if (-not (Test-Path ".env")) {
    Write-Host "Missing .env file. Configure it using .env.example." -ForegroundColor Red
    exit 1
}

# Load local cookie configuration
$cookieSetting = Get-Content ".env" |
    Where-Object { $_ -match '^APP_COOKIE_SECURE=' }

if ($cookieSetting) {
    $env:APP_COOKIE_SECURE = ($cookieSetting -split '=', 2)[1].Trim()
}

# Start PostgreSQL and wait until healthy
Write-Host "Starting PostgreSQL..." -ForegroundColor Cyan

docker compose up -d --wait

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to start PostgreSQL." -ForegroundColor Red
    exit 1
}

# Start Spring Boot in a separate terminal
Write-Host "Starting Spring Boot backend..." -ForegroundColor Cyan

Start-Process powershell.exe `
    -WorkingDirectory "$PSScriptRoot\backend" `
    -ArgumentList "-NoExit", "-Command", ".\mvnw.cmd spring-boot:run"

# Start React in a separate terminal
Write-Host "Starting React frontend..." -ForegroundColor Cyan

Start-Process powershell.exe `
    -WorkingDirectory "$PSScriptRoot\frontend" `
    -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "Development processes launched." -ForegroundColor Green
Write-Host "Check the new terminals for startup results."
Write-Host "Frontend: http://localhost:5173"
Write-Host "Backend:  http://localhost:8080"
