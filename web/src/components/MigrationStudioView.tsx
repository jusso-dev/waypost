import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Upload } from 'lucide-react';
import { MigrationJob } from '../data/demoData';

interface ImportedTicketRow {
  legacyRef: string;
  title: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  category: string;
  caller: string;
  ciTag: string;
}

interface Props {
  jobs: MigrationJob[];
  onImportTickets: (profileName: string, rows: ImportedTicketRow[]) => void;
}

const SAMPLE_ENTERPRISE_CSV = `number,short_description,priority,state,category,caller_id,cmdb_ci
INC0049210,Branch office switch port flapping on floor 3,2,In Progress,Network,rachel.wong@northside.example,CI-NET-GW01
INC0049211,Payroll PDF generator throwing timeout after upgrade,1,New,Finance ERP,liam.oconnor@northside.example,CI-SQL-ERP01`;

const SAMPLE_ISSUEDESK_CSV = `issue_key,summary,priority,status,request_type,reporter,asset_tag
SD-8841,Provision new contractor Entra ID guest account,3,Open,Access Request,samira@harbour.example,CI-ENTRA-01
SD-8842,Intune BitLocker recovery key escrow verification,2,In Progress,Endpoint Security,maya.patel@northside.example,CI-ENDPT-SYD14`;

function parseAndMapCsv(csv: string): { rows: ImportedTicketRow[]; detectedCols: { source: string; target: string }[] } {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return { rows: [], detectedCols: [] };
  const headers = lines[0].split(',').map((h) => h.trim());

  const mapCol = (h: string): string => {
    const low = h.toLowerCase();
    if (['number', 'issue_key', 'ticket_number', 'key'].includes(low)) return 'wp_ticketnumber';
    if (['short_description', 'summary', 'title'].includes(low)) return 'wp_title';
    if (['priority', 'severity'].includes(low)) return 'wp_priority';
    if (['state', 'status'].includes(low)) return 'wp_ticketstatus';
    if (['category', 'request_type', 'issue_type'].includes(low)) return 'wp_category';
    if (['caller_id', 'reporter', 'caller_email'].includes(low)) return 'wp_callerid';
    if (['cmdb_ci', 'asset_tag', 'configuration_item'].includes(low)) return 'wp_primaryciid';
    return 'wp_answersjson (preserved)';
  };

  const detectedCols = headers.map((h) => ({ source: h, target: mapCol(h) }));
  const rows: ImportedTicketRow[] = lines.slice(1).map((line, i) => {
    const cols = line.split(',').map((v) => v.trim());
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => { obj[h.toLowerCase()] = cols[idx] ?? ''; });
    const rawP = (obj.priority || '3').toLowerCase();
    const priority: 'P1' | 'P2' | 'P3' | 'P4' =
      rawP.includes('1') || rawP.includes('crit') ? 'P1' : rawP.includes('2') || rawP.includes('high') ? 'P2' : rawP.includes('4') || rawP.includes('low') ? 'P4' : 'P3';
    return {
      legacyRef: obj.number || obj.issue_key || `LEGACY-${i + 1}`,
      title: obj.short_description || obj.summary || obj.title || 'Migrated Record',
      priority,
      category: obj.category || obj.request_type || 'Migrated',
      caller: obj.caller_id || obj.reporter || 'migrated@example.org',
      ciTag: obj.cmdb_ci || obj.asset_tag || 'CI-ENTRA-01',
    };
  });

  return { rows, detectedCols };
}

export const MigrationStudioView: React.FC<Props> = ({ jobs, onImportTickets }) => {
  const [profile, setProfile] = useState<'enterprise' | 'issuetracker'>('enterprise');
  const [csvText, setCsvText] = useState(SAMPLE_ENTERPRISE_CSV);
  const [importedBanner, setImportedBanner] = useState<string | null>(null);

  const { rows, detectedCols } = parseAndMapCsv(csvText);

  const switchProfile = (next: 'enterprise' | 'issuetracker') => {
    setProfile(next);
    setCsvText(next === 'enterprise' ? SAMPLE_ENTERPRISE_CSV : SAMPLE_ISSUEDESK_CSV);
    setImportedBanner(null);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">ITSM Migration Studio</h1>
          <p className="page-head__sub">
            Auto-map and import CSV / JSON exports from legacy enterprise ITSM tables or issue-tracking service desks directly into Dataverse (<span className="mono">scripts/migrate-itsm.mjs</span>)
          </p>
        </div>
        <span className="pill pill--info mono">wp_migrationjob</span>
      </div>

      <div className="grid-cockpit">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">1. Source Export &amp; Dry-Run Mapper</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`btn btn--sm ${profile === 'enterprise' ? 'btn--primary' : ''}`}
                onClick={() => switchProfile('enterprise')}
              >
                Enterprise ITSM Export
              </button>
              <button
                type="button"
                className={`btn btn--sm ${profile === 'issuetracker' ? 'btn--primary' : ''}`}
                onClick={() => switchProfile('issuetracker')}
              >
                Issue Desk Export
              </button>
            </div>
          </div>
          <div className="panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label htmlFor="mig-csv" className="field__label">Paste CSV Export (auto-detects legacy columns)</label>
              <textarea
                id="mig-csv"
                className="textarea mono"
                rows={5}
                value={csvText}
                onChange={(e) => {
                  setCsvText(e.target.value);
                  setImportedBanner(null);
                }}
              />
            </div>

            <div>
              <div className="mono muted" style={{ fontSize: 11, marginBottom: 6 }}>
                AUTO-DETECTED FIELD MAPPING ({detectedCols.length} COLUMNS)
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Legacy Source Column</th>
                      <th>Waypost Dataverse Target</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detectedCols.map((m) => (
                      <tr key={m.source}>
                        <td className="mono">{m.source}</td>
                        <td className="mono" style={{ color: 'var(--color-accent)' }}>
                          <ArrowRight size={11} aria-hidden="true" style={{ marginRight: 6 }} />
                          {m.target}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <span className="pill pill--ok">
                <CheckCircle2 size={12} aria-hidden="true" /> Dry-run valid: {rows.length} row(s) ready
              </span>
              <button
                type="button"
                className="btn btn--primary"
                disabled={rows.length === 0}
                onClick={() => {
                  const label = profile === 'enterprise' ? 'Enterprise ITSM Table Export' : 'Issue-Tracker Service Desk Export';
                  onImportTickets(label, rows);
                  setImportedBanner(`Imported ${rows.length} legacy ticket(s) into the live Waypost Queue.`);
                }}
              >
                <Upload size={14} aria-hidden="true" /> Import {rows.length} Record(s) into Dataverse
              </button>
            </div>

            {importedBanner && (
              <div className="callout mono" style={{ fontSize: 12, color: 'var(--color-ok)' }} role="status">
                {importedBanner}
              </div>
            )}
          </div>
        </section>

        {/* Migration Audit Ledger */}
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Migration Audit Ledger</h2>
            <span className="pill mono">{jobs.length} jobs</span>
          </div>
          <div className="panel__body panel__body--flush table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Target</th>
                  <th>Imported</th>
                  <th>Errors</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td>
                      <strong style={{ color: 'var(--color-ink)' }}>{j.name}</strong>
                      <div className="muted" style={{ fontSize: 11 }}>{j.sourceProfile} · {j.completedAt}</div>
                    </td>
                    <td className="mono" style={{ color: 'var(--color-accent)' }}>{j.targetEntity}</td>
                    <td className="mono num">{j.importedRows}/{j.totalRows}</td>
                    <td>
                      <span className={`pill ${j.failedRows === 0 ? 'pill--ok' : 'pill--warn'}`}>{j.failedRows}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
