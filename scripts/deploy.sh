#!/usr/bin/env bash
set -euo pipefail

ENV_URL=""
SEED_DATA="false"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --env)
      ENV_URL="$2"
      shift 2
      ;;
    --seed-sample-data)
      SEED_DATA="true"
      shift
      ;;
    *)
      echo "Unknown option: $1"
      echo "Usage: ./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com [--seed-sample-data]"
      exit 1
      ;;
  esac
done

if [[ -z "$ENV_URL" ]]; then
  echo "Error: --env <dataverse-url> is required."
  exit 1
fi

if ! command -v pac >/dev/null 2>&1; then
  echo "Error: Power Platform CLI (pac) is required. Install via: dotnet tool install --global Microsoft.PowerApps.CLI.Tool"
  exit 1
fi

echo "==> Validating and packaging Waypost solution..."
node scripts/validate-solution.mjs
node scripts/pack-solution.mjs

echo "==> Selecting Dataverse environment: $ENV_URL"
pac auth select --name "$ENV_URL" >/dev/null 2>&1 || pac auth create --environment "$ENV_URL"

echo "==> Importing Waypost Core Dataverse Solution..."
pac solution import --path dist/Waypost_Core_Unmanaged.zip --activate-plugins --publish-changes

echo "==> Uploading Waypost Power Pages Self-Service Portal (Enhanced Data Model v2)..."
pac pages upload --path power-pages/waypost-portal --modelVersion 2

if [[ "$SEED_DATA" == "true" ]]; then
  echo "==> Starter seed payload available at scripts/seed-sample-data.json"
  echo "    Import using pac data import or Dataverse Web API batch endpoint."
fi

echo "==> Waypost deployment complete!"
echo "    Next: Open Solutions -> WaypostCore -> Environment Variables to set wp_SupportMailbox and wp_PortalBaseUrl."
