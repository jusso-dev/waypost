#!/usr/bin/env node
/**
 * Lightweight syntax & manifest verification for PCF TypeScript control.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const indexTs = fs.readFileSync(
  path.join(root, 'pcf-controls/TicketProductivityPane/index.ts'),
  'utf8'
);
const manifest = fs.readFileSync(
  path.join(root, 'pcf-controls/TicketProductivityPane/ControlManifest.Input.xml'),
  'utf8'
);

if (!indexTs.includes('export class TicketProductivityPane')) {
  console.error('PCF index.ts missing TicketProductivityPane class export');
  process.exit(1);
}
if (!manifest.includes('constructor="TicketProductivityPane"')) {
  console.error('PCF manifest missing TicketProductivityPane constructor');
  process.exit(1);
}

console.log('PCF control manifest and TypeScript source verified.');
