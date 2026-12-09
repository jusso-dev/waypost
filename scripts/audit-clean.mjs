#!/usr/bin/env node
/**
 * Repository hygiene & security audit script.
 * Ensures no hardcoded secrets, private tokens, or tenant-specific credentials
 * are committed into the public open-source repository.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /gho_[A-Za-z0-9]{20,}/,
  /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /DefaultEndpointsProtocol=https;AccountKey=/,
];

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'downloads']);
const TEXT_EXTS = new Set([
  '.md', '.txt', '.json', '.xml', '.yml', '.yaml', '.html', '.css', '.js', '.mjs', '.ts', '.tsx', '.jsx', '.sh', '.ps1', '.tmdl', '.pbip',
]);

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase()) || entry.name === 'LICENSE') {
      files.push(full);
    }
  }
  return files;
}

const selfPath = path.resolve(__dirname, 'audit-clean.mjs');
const hits = [];

for (const file of walk(root)) {
  if (path.resolve(file) === selfPath) continue;
  const content = fs.readFileSync(file, 'utf8');
  for (const pat of SECRET_PATTERNS) {
    const match = content.match(pat);
    if (match) {
      hits.push({ file: path.relative(root, file), match: match[0] });
    }
  }
}

if (hits.length > 0) {
  console.error('Security hygiene audit failed! Found disallowed patterns:');
  for (const h of hits) {
    console.error(`  - ${h.file}: "${h.match}"`);
  }
  process.exit(1);
}

console.log('Repository hygiene audit passed.');
