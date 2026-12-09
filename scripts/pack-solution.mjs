#!/usr/bin/env node
/**
 * Packages the Dataverse Solution, Power Pages Portal, and Power BI Template
 * into ready-to-import .zip archives in dist/ and web/public/downloads/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const webDownloads = path.join(root, 'web/public/downloads');
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(webDownloads, { recursive: true });

// Ensure [Content_Types].xml exists inside solution/src for standard Dataverse solution zip packaging
const contentTypesPath = path.join(root, 'solution/src/[Content_Types].xml');
fs.writeFileSync(
  contentTypesPath,
  `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="xml" ContentType="application/octet-stream" />
  <Default Extension="json" ContentType="application/octet-stream" />
</Types>
`
);

function zipDir(sourceDir, outZip) {
  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);
  execFileSync('zip', ['-rq', outZip, '.'], { cwd: sourceDir });
}

const coreZip = path.join(distDir, 'Waypost_Core_Unmanaged.zip');
const portalZip = path.join(distDir, 'Waypost_Portal_Package.zip');
const pbiZip = path.join(distDir, 'Waypost_PowerBI_Template.zip');

zipDir(path.join(root, 'solution/src'), coreZip);
zipDir(path.join(root, 'power-pages/waypost-portal'), portalZip);
zipDir(path.join(root, 'power-bi'), pbiZip);

// Mirror into web/public/downloads so the hosted GitHub Pages site serves direct downloads
for (const file of [coreZip, portalZip, pbiZip]) {
  fs.copyFileSync(file, path.join(webDownloads, path.basename(file)));
}

console.log('Packaged release archives:');
for (const file of [coreZip, portalZip, pbiZip]) {
  const sizeKb = (fs.statSync(file).size / 1024).toFixed(1);
  console.log(`  - ${path.relative(root, file)} (${sizeKb} KB)`);
}
