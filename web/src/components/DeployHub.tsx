import React, { useState } from 'react';
import { Database, Download, Globe, Shield, Terminal } from 'lucide-react';
import modelData from '../data/dataverse-model.json';

interface EntityDef {
  logicalName: string;
  displayName: string;
  pluralName: string;
  primaryAttribute: string;
  description: string;
  columns: { name: string; displayName: string; type: string; required?: boolean; target?: string; optionSet?: string }[];
}

export const DeployHub: React.FC = () => {
  const entities = modelData.entities as EntityDef[];
  const [selectedEntity, setSelectedEntity] = useState<EntityDef>(entities[0]);
  const [search, setSearch] = useState('');

  const filtered = entities.filter(
    (e) =>
      !search ||
      e.logicalName.includes(search.toLowerCase()) ||
      e.displayName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Direct Package Downloads & 1-Command Deploy */}
      <div className="grid-3">
        <div className="card">
          <div style={{ color: 'var(--accent)', marginBottom: 6 }}><Database size={20} /></div>
          <h3 className="card-title">Dataverse Core Solution</h3>
          <p className="muted" style={{ fontSize: 13 }}>
            25 tables (<span className="mono">wp_*</span>), 22 option sets, 3 BPFs, 6 security roles, Model-Driven App, and 12 Power Automate flows.
          </p>
          <a className="btn btn-primary btn-sm" href="./downloads/Waypost_Core_Unmanaged.zip" download>
            <Download size={14} /> Download Waypost_Core_Unmanaged.zip
          </a>
        </div>

        <div className="card">
          <div style={{ color: 'var(--purple)', marginBottom: 6 }}><Globe size={20} /></div>
          <h3 className="card-title">Power Pages Portal Package</h3>
          <p className="muted" style={{ fontSize: 13 }}>
            Enhanced Data Model v2 site with Liquid + FetchXML templates, live KB deflection, conditional forms, and least-privilege Table Permissions.
          </p>
          <a className="btn btn-primary btn-sm" href="./downloads/Waypost_Portal_Package.zip" download>
            <Download size={14} /> Download Waypost_Portal_Package.zip
          </a>
        </div>

        <div className="card">
          <div style={{ color: 'var(--success)', marginBottom: 6 }}><Shield size={20} /></div>
          <h3 className="card-title">Power BI Analytics Template</h3>
          <p className="muted" style={{ fontSize: 13 }}>
            Direct-to-Dataverse TMDL semantic model &amp; executive dashboards covering SLA Compliance, MTTR, Change Success, and Entitlement Burn.
          </p>
          <a className="btn btn-primary btn-sm" href="./downloads/Waypost_PowerBI_Template.zip" download>
            <Download size={14} /> Download Waypost_PowerBI_Template.zip
          </a>
        </div>
      </div>

      {/* Quickstart Commands */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title"><Terminal size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />Deploy into Your Tenant in 5 Minutes (PAC CLI)</h3>
          <span className="badge badge-ok">100% Tenant-Resident · Australia &amp; All Geos</span>
        </div>
        <div className="code-block">{`git clone https://github.com/jusso-dev/waypost.git
cd waypost
npm run validate && npm run pack

# Connect to your Dynamics 365 / Dataverse environment (e.g. Australia East/Southeast)
pac auth create --environment https://<your-org>.crm6.dynamics.com

# Import Dataverse solution, activate flows, and upload Power Pages portal
./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com --seed-sample-data`}</div>
      </div>

      {/* Interactive 25-Table Dataverse Schema Explorer */}
      <div className="split-workspace">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Dataverse Schema Explorer ({entities.length} Custom Tables)</h3>
              <span className="muted">Plus native D365 tables: <span className="mono">account, contact, systemuser, team, businessunit</span></span>
            </div>
            <input
              className="input"
              style={{ width: 200 }}
              placeholder="Filter tables..."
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
                    className={`clickable ${selectedEntity.logicalName === e.logicalName ? 'selected-row' : ''}`}
                    onClick={() => setSelectedEntity(e)}
                  >
                    <td className="mono" style={{ color: 'var(--accent)' }}>{e.logicalName}</td>
                    <td><strong>{e.displayName}</strong></td>
                    <td className="mono">{e.columns.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="mono" style={{ color: 'var(--accent)', fontSize: 12 }}>{selectedEntity.logicalName}</div>
          <h3 className="card-title" style={{ marginTop: 4 }}>{selectedEntity.displayName}</h3>
          <p className="muted">{selectedEntity.description}</p>
          <div className="table-wrap" style={{ maxHeight: 340, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Type</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {selectedEntity.columns.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <div className="mono" style={{ fontSize: 12 }}>{c.name}</div>
                      <div className="muted" style={{ fontSize: 11 }}>{c.displayName}</div>
                    </td>
                    <td><span className="badge badge-p3">{c.type}</span></td>
                    <td className="mono muted" style={{ fontSize: 11 }}>
                      {c.target ? `→ ${c.target}` : c.optionSet || (c.required ? 'Required' : '—')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
