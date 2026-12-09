import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import modelData from '../data/dataverse-model.json';

interface EntityDef {
  logicalName: string;
  displayName: string;
  pluralName: string;
  primaryAttribute: string;
  description: string;
  columns: { name: string; displayName: string; type: string; required?: boolean; target?: string; optionSet?: string }[];
}

const DEPLOY_SNIPPET = `git clone https://github.com/jusso-dev/waypost.git
cd waypost
npm run validate && npm run pack

pac auth create --environment https://<your-org>.crm6.dynamics.com
./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com --seed-sample-data`;

export const DeployHub: React.FC = () => {
  const entities = modelData.entities as EntityDef[];
  const [selectedEntity, setSelectedEntity] = useState<EntityDef>(entities[0]);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filtered = entities.filter(
    (e) =>
      !search ||
      e.logicalName.includes(search.toLowerCase()) ||
      e.displayName.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DEPLOY_SNIPPET);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      {/* Asymmetric 2-column download + CLI block (avoids generic 3-equal-icon-card grid) */}
      <div className="split-pane">
        <section className="surface">
          <div className="surface__head">
            <h3 className="surface__title">Release Packages (v1.0.0)</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>MIT Licensed</span>
          </div>
          <div className="row-list">
            <div className="row-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--color-ink)' }}>Dataverse Core Solution</strong>
                <div className="muted" style={{ fontSize: 12 }}>
                  25 tables (<span className="mono">wp_*</span>), 22 choice sets, 3 BPFs, 6 security roles, Model-Driven App, 12 Power Automate flows.
                </div>
              </div>
              <a className="btn btn--primary btn--sm" href="./downloads/Waypost_Core_Unmanaged.zip" download>
                <Download size={13} aria-hidden="true" /> Core .zip
              </a>
            </div>

            <div className="row-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--color-ink)' }}>Power Pages Portal Package</strong>
                <div className="muted" style={{ fontSize: 12 }}>
                  Enhanced Data Model v2 templates (Liquid + FetchXML), Entra ID auth settings, Contact-scoped Table Permissions.
                </div>
              </div>
              <a className="btn btn--sm" href="./downloads/Waypost_Portal_Package.zip" download>
                <Download size={13} aria-hidden="true" /> Portal .zip
              </a>
            </div>

            <div className="row-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--color-ink)' }}>Power BI Analytics Template</strong>
                <div className="muted" style={{ fontSize: 12 }}>
                  Direct-to-Dataverse TMDL semantic model &amp; executive report definitions.
                </div>
              </div>
              <a className="btn btn--sm" href="./downloads/Waypost_PowerBI_Template.zip" download>
                <Download size={13} aria-hidden="true" /> Power BI .zip
              </a>
            </div>
          </div>
        </section>

        <div className="code-frame">
          <div className="code-frame__head">
            <span className="code-frame__file">scripts/deploy.sh · PAC CLI</span>
            <div className="code-frame__right">
              <span className="status-ok">TENANT-RESIDENT</span>
              <button type="button" className="code-frame__copy" onClick={handleCopy}>
                {copied ? <><Check size={11} aria-hidden="true" /> Copied</> : <><Copy size={11} aria-hidden="true" /> Copy</>}
              </button>
            </div>
          </div>
          <pre className="code-frame__pre">{DEPLOY_SNIPPET}</pre>
        </div>
      </div>

      {/* 25-Table Dataverse Schema Explorer */}
      <div className="split-pane">
        <section className="surface">
          <div className="surface__head">
            <div>
              <h3 className="surface__title">Dataverse Schema Explorer ({entities.length} Tables)</h3>
              <span className="muted" style={{ fontSize: 12 }}>
                Reuses native <span className="mono">account, contact, team, businessunit</span>
              </span>
            </div>
            <label htmlFor="schema-search" className="sr-only">Filter Dataverse tables</label>
            <input
              id="schema-search"
              className="input"
              style={{ width: 200, minHeight: 34, paddingBlock: 4 }}
              type="search"
              placeholder="Filter tables…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="table-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Logical Name</th>
                  <th>Display Name</th>
                  <th>Columns</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr
                    key={e.logicalName}
                    className={`is-clickable ${selectedEntity.logicalName === e.logicalName ? 'is-selected' : ''}`}
                    onClick={() => setSelectedEntity(e)}
                  >
                    <td className="mono" style={{ color: 'var(--color-accent)' }}>{e.logicalName}</td>
                    <td style={{ color: 'var(--color-ink)', fontWeight: 500 }}>{e.displayName}</td>
                    <td className="mono num">{e.columns.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="surface">
          <div className="surface__head">
            <div>
              <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 12 }}>{selectedEntity.logicalName}</span>
              <h3 className="surface__title">{selectedEntity.displayName}</h3>
            </div>
            <span className="tag mono">{selectedEntity.columns.length} cols</span>
          </div>
          <p className="muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 12 }}>{selectedEntity.description}</p>
          <div className="table-wrap" style={{ maxHeight: 340, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Type</th>
                  <th>Target / Choice</th>
                </tr>
              </thead>
              <tbody>
                {selectedEntity.columns.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <div className="mono" style={{ fontSize: 12, color: 'var(--color-ink)' }}>{c.name}</div>
                      <div className="muted" style={{ fontSize: 11 }}>{c.displayName}</div>
                    </td>
                    <td><span className="tag">{c.type}</span></td>
                    <td className="mono muted" style={{ fontSize: 11 }}>
                      {c.target ? `→ ${c.target}` : c.optionSet || (c.required ? 'Required' : '—')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      </div>
    </div>
  );
};
