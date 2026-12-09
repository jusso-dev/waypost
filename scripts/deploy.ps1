param(
  [Parameter(Mandatory = $true)]
  [string]$EnvironmentUrl,
  [switch]$SeedSampleData
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command pac -ErrorAction SilentlyContinue)) {
  Write-Error "Power Platform CLI (pac) not found. Install via: dotnet tool install --global Microsoft.PowerApps.CLI.Tool"
}

Write-Host "==> Validating and packaging Waypost solution..."
node scripts/validate-solution.mjs
node scripts/pack-solution.mjs

Write-Host "==> Authenticating to $EnvironmentUrl..."
pac auth create --environment $EnvironmentUrl

Write-Host "==> Importing Waypost Core Dataverse Solution..."
pac solution import --path dist/Waypost_Core_Unmanaged.zip --activate-plugins --publish-changes

Write-Host "==> Uploading Power Pages Self-Service Portal..."
pac pages upload --path power-pages/waypost-portal --modelVersion 2

if ($SeedSampleData) {
  Write-Host "==> Starter dataset available at scripts/seed-sample-data.json"
}

Write-Host "==> Waypost deployment complete!"
