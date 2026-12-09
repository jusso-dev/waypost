#!/usr/bin/env node
/**
 * Waypost ITSM Data Migration CLI
 * Transforms CSV or JSON exports from legacy enterprise ITSM / service-desk platforms
 * into Dataverse Web API payloads (wp_tickets, wp_problems, wp_changerequests, wp_configurationitems, wp_assets).
 *
 * Usage:
 *   node scripts/migrate-itsm.mjs --input export.json --profile standard-itsm --out dataverse-batch.json [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';

const FIELD_ALIASES = {
  wp_ticketnumber: ['number', 'ticket_number', 'issue_key', 'key', 'id', 'incident_id'],
  wp_title: ['short_description', 'summary', 'title', 'subject'],
  wp_description: ['description', 'details', 'body'],
  wp_priority: ['priority', 'severity', 'urgency_level'],
  wp_ticketstatus: ['state', 'status', 'stage'],
  wp_category: ['category', 'issue_type', 'request_type', 'service_category'],
  wp_calleremail: ['caller_id', 'caller_email', 'reporter', 'requester_email'],
  wp_primarycitag: ['cmdb_ci', 'configuration_item', 'asset_tag', 'affected_ci'],
};

const PRIORITY_MAP = {
  '1': 10100, 'p1': 10100, 'critical': 10100, 'highest': 10100,
  '2': 10101, 'p2': 10101, 'high': 10101,
  '3': 10102, 'p3': 10102, 'medium': 10102, 'moderate': 10102, 'normal': 10102,
  '4': 10103, 'p4': 10103, 'low': 10103, 'lowest': 10103,
};

const STATUS_MAP = {
  'new': 10500, 'open': 10500, 'to do': 10500,
  'triaged': 10501, 'assigned': 10501,
  'in progress': 10502, 'work in progress': 10502,
  'awaiting customer': 10503, 'on hold': 10503, 'waiting for customer': 10503,
  'awaiting approval': 10504,
  'resolved': 10506, 'done': 10506,
  'closed': 10507,
};

function parseCsv(raw) {
  const lines = raw.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((h, idx) => { row[h] = vals[idx] ?? ''; });
    return row;
  });
}

function resolveField(row, targetCol) {
  const keys = Object.keys(row);
  for (const alias of FIELD_ALIASES[targetCol] || []) {
    const match = keys.find((k) => k.toLowerCase() === alias);
    if (match && row[match] !== '') return row[match];
  }
  return '';
}

export function transformLegacyRecords(rows) {
  const transformed = [];
  const errors = [];

  rows.forEach((row, index) => {
    const title = resolveField(row, 'wp_title');
    if (!title) {
      errors.push({ row: index + 1, reason: 'Missing title/summary/short_description column' });
      return;
    }
    const rawPrio = String(resolveField(row, 'wp_priority')).toLowerCase();
    const rawStatus = String(resolveField(row, 'wp_ticketstatus')).toLowerCase();
    transformed.push({
      legacyReference: resolveField(row, 'wp_ticketnumber') || `MIG-${index + 1}`,
      wp_title: title,
      wp_description: resolveField(row, 'wp_description') || title,
      wp_priority: PRIORITY_MAP[rawPrio] ?? 10102,
      wp_ticketstatus: STATUS_MAP[rawStatus] ?? 10500,
      wp_category: resolveField(row, 'wp_category') || 'Migrated',
      wp_tickettype: 10000,
      wp_channel: 10400,
      legacyCaller: resolveField(row, 'wp_calleremail'),
      legacyCiTag: resolveField(row, 'wp_primarycitag'),
    });
  });

  return { transformed, errors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const inputIdx = args.indexOf('--input');
  const outIdx = args.indexOf('--out');
  const dryRun = args.includes('--dry-run');

  if (inputIdx === -1 || !args[inputIdx + 1]) {
    console.log('Usage: node scripts/migrate-itsm.mjs --input <file.csv|file.json> [--out dataverse-import.json] [--dry-run]');
    process.exit(0);
  }

  const inputPath = path.resolve(args[inputIdx + 1]);
  const raw = fs.readFileSync(inputPath, 'utf8');
  const rows = inputPath.endsWith('.json') ? JSON.parse(raw) : parseCsv(raw);
  const { transformed, errors } = transformLegacyRecords(rows);

  console.log(`Waypost Migration Summary: ${transformed.length} valid, ${errors.length} error(s) out of ${rows.length} source row(s).`);
  if (!dryRun && outIdx !== -1 && args[outIdx + 1]) {
    fs.writeFileSync(path.resolve(args[outIdx + 1]), JSON.stringify({ entitySet: 'wp_tickets', records: transformed, errors }, null, 2));
    console.log(`Wrote Dataverse import payload to ${args[outIdx + 1]}`);
  }
}
