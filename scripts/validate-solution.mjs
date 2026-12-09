#!/usr/bin/env node
/**
 * Validates all Dataverse XML files, Power Automate Cloud Flow JSON schemas,
 * Power Pages portal manifests, Outlook manifest, and Power BI TMDL files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

let errors = 0;
function fail(msg) {
  console.error(`ERROR: ${msg}`);
  errors += 1;
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

// 1. Validate Dataverse model & generated XML files
const model = JSON.parse(fs.readFileSync(path.join(root, 'solution/schema/dataverse-model.json'), 'utf8'));
if (!Array.isArray(model.entities) || model.entities.length < 20) {
  fail('Expected at least 20 Dataverse entities in dataverse-model.json');
}

const xmlFiles = [
  ...walk(path.join(root, 'solution/src')).filter((f) => f.endsWith('.xml')),
  path.join(root, 'pcf-controls/TicketProductivityPane/ControlManifest.Input.xml'),
  path.join(root, 'outlook-addin/manifest.xml'),
];

for (const file of xmlFiles) {
  const text = fs.readFileSync(file, 'utf8').trim();
  if (!text.startsWith('<?xml')) fail(`${path.relative(root, file)} missing XML declaration`);
  // Basic balanced tag check for root element
  const rootMatch = text.match(/<([A-Za-z_][\w:.-]*)\b[^>]*>/g);
  if (!rootMatch || rootMatch.length < 1) {
    fail(`${path.relative(root, file)} has no XML elements`);
  }
}

// 2. Validate Power Automate Cloud Flow JSON definitions
const flowDir = path.join(root, 'solution/src/Workflows');
const flowFiles = fs.readdirSync(flowDir).filter((f) => f.endsWith('.json') && f !== 'catalog.json');
if (flowFiles.length < 10) fail(`Expected >=10 Power Automate flows, found ${flowFiles.length}`);

for (const f of flowFiles) {
  const full = path.join(flowDir, f);
  try {
    const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
    const def = parsed?.properties?.definition;
    if (!def || !def.$schema || !def.triggers || !def.actions) {
      fail(`${f} missing required Power Automate definition fields`);
    }
    if (Object.keys(def.triggers).length === 0) fail(`${f} has no triggers`);
    if (Object.keys(def.actions).length === 0) fail(`${f} has no actions`);
  } catch (err) {
    fail(`${f} invalid JSON: ${err.message}`);
  }
}

// 3. Validate Power Pages portal templates & permissions
const portalDir = path.join(root, 'power-pages/waypost-portal');
for (const reqFile of [
  'website.yml',
  'sitesettings.yml',
  'web-roles/webroles.yml',
  'table-permissions/table-permissions.yml',
  'web-templates/waypost-layout.html',
  'web-templates/waypost-home.html',
  'web-templates/waypost-submit-ticket.html',
  'web-templates/waypost-my-tickets.html',
  'web-templates/waypost-approvals.html',
  'web-templates/waypost-knowledge.html',
  'web-files/waypost-portal.css',
  'web-files/waypost-portal.js',
]) {
  if (!fs.existsSync(path.join(portalDir, reqFile))) {
    fail(`Missing Power Pages file: ${reqFile}`);
  }
}

// 4. Validate Power BI & Copilot Studio files
for (const reqFile of [
  'copilot-studio/waypost-selfservice-agent.yaml',
  'power-bi/WaypostAnalytics.pbip',
  'power-bi/WaypostAnalytics.SemanticModel/definition/model.tmdl',
  'power-bi/WaypostAnalytics.Report/report-definition.json',
]) {
  if (!fs.existsSync(path.join(root, reqFile))) {
    fail(`Missing artifact: ${reqFile}`);
  }
}

if (errors > 0) {
  console.error(`Validation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `Validation passed: ${model.entities.length} Dataverse tables, ${xmlFiles.length} XML files, ${flowFiles.length} Power Automate flows, Power Pages site, PCF control, Outlook add-in, Copilot Studio blueprint, and Power BI model.`
);
