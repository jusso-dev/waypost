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

# Deploy into your Dynamics 365 / Dataverse environment (Australia East or any geo)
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
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Dataverse Schema &amp; Tenant Deployment</h1>
          <p className="page-head__sub">
            Download pre-packaged solution archives or deploy directly with Power Platform CLI (<span className="mono">pac</span>) — 100% tenant-resident, MIT licensed
          </p>
        </div>
        <a className="btn btn--primary btn--sm" href="./downloads/Waypost_Core_Unmanaged.zip" download>
          <Download size={13} aria-hidden="true" /> Download Core Solution .zip
        </a>
      </div>

      <div className="grid-cockpit" style={{ marginBottom: 'var(--space-sm)' }}>
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Ready-to-Import Release Packages</h2>
            <span className="pill pill--ok mono">v1.0.0 · MIT</span>
          </div>
          <div className="panel__body list-rows">
            <div className="list-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--color-ink)' }}>Dataverse Core Solution</strong>
                <div className="muted" style={{ fontSize: 12 }}>
                  {entities.length} custom tables (<span className="mono">wp_*</span>), 26 choice sets, 3 BPFs, 6 security roles, Model-Driven App, 15 Power Automate flows.
                </div>
              </div>
              <a className="btn btn--primary btn--sm" href="./downloads/Waypost_Core_Unmanaged.zip" download>
                <Download size={12} aria-hidden="true" /> Core .zip
              </a>
            </div>
            <div className="list-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--color-ink)' }}>Power Pages Portal Package</strong>
                <div className="muted" style={{ fontSize: 12 }}>
                  Enhanced Data Model v2 site with Liquid + FetchXML templates, Entra ID auth, and Contact-scoped Table Permissions.
                </div>
              </div>
              <a className="btn btn--sm" href="./downloads/Waypost_Portal_Package.zip" download>
                <Download size={12} aria-hidden="true" /> Portal .zip
              </a>
            </div>
            <div className="list-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: 'var(--color-ink)' }}>Power BI Analytics Template</strong>
                <div className="muted" style={{ fontSize: 12 }}>
                  Direct-to-Dataverse TMDL semantic model &amp; report layout.
                </div>
              </div>
              <a className="btn btn--sm" href="./downloads/Waypost_PowerBI_Template.zip" download>
                <Download size={12} aria-hidden="true" /> Power BI .zip
              </a>
            </div>
          </div>
        </section>

        <div className="code-frame">
          <div className="code-frame__head">
            <span>scripts/deploy.sh · PAC CLI</span>
            <button type="button" className="code-copy-btn" onClick={handleCopy}>
              {copied ? <><Check size={11} aria-hidden="true" /> Copied</> : <><Copy size={11} aria-hidden="true" /> Copy</>}
            </button>
          </div>
          <pre className="code-frame__pre">{DEPLOY_SNIPPET}</pre>
        </div>
      </div>

      <div className="grid-cockpit">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Dataverse Tables ({entities.length} Custom + Native D365)</h2>
            <input
              className="input"
              style={{ width: 200, minHeight: 30, paddingBlock: 4 }}
              type="search"
              placeholder="Filter tables…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Filter Dataverse tables"
            />
          </div>
          <div className="panel__body panel__body--flush table-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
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

        <aside className="panel">
          <div className="panel__head">
            <div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>{selectedEntity.logicalName}</div>
              <h2 className="panel__title">{selectedEntity.displayName}</h2>
            </div>
            <span className="pill mono">{selectedEntity.columns.length} cols</span>
          </div>
          <div className="panel__body">
            <p className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>{selectedEntity.description}</p>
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
                      <td><span className="pill">{c.type}</span></td>
                      <td className="mono muted" style={{ fontSize: 11 }}>
                        {c.target ? `→ ${c.target}` : c.optionSet || (c.required ? 'Required' : '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
