import React, { useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { AssetRecord, DiscoverySource } from '../data/demoData';

interface Props {
  assets: AssetRecord[];
  discoverySources: DiscoverySource[];
  onRunMicrosoftDiscovery: () => void;
  onCreateRemediationTicket: (asset: AssetRecord) => void;
}

export const AssetDiscoveryView: React.FC<Props> = ({
  assets,
  discoverySources,
  onRunMicrosoftDiscovery,
  onCreateRemediationTicket,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'RISK' | 'NONCOMPLIANT'>('ALL');

  const filtered = assets.filter((a) => {
    if (filter === 'RISK' && a.defenderExposure !== 'High' && a.defenderExposure !== 'Critical') return false;
    if (filter === 'NONCOMPLIANT' && a.compliance !== 'Non-Compliant') return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      a.assetTag.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.serialNumber.toLowerCase().includes(q) ||
      a.assignedUser.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Asset Register &amp; Microsoft Discovery</h1>
          <p className="page-head__sub">
            Hardware &amp; software inventory (<span className="mono">wp_asset</span>) synced automatically from Microsoft Intune, Defender for Endpoint, Entra ID, and Azure Resource Graph
          </p>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={onRunMicrosoftDiscovery}>
          <RefreshCw size={13} aria-hidden="true" /> Run Intune &amp; Defender Sync
        </button>
      </div>

      {/* Microsoft Discovery Connectors Grid */}
      <div className="grid-2" style={{ marginBottom: 'var(--space-md)' }}>
        {discoverySources.map((src) => (
          <section key={src.id} className="panel">
            <div className="panel__head">
              <div>
                <h2 className="panel__title">{src.name}</h2>
                <div className="mono muted" style={{ fontSize: 11 }}>{src.apiEndpoint}</div>
              </div>
              <span className={`pill ${src.status === 'Healthy' ? 'pill--ok' : 'pill--warn'}`}>
                <span className="pill__dot" /> {src.status}
              </span>
            </div>
            <div className="panel__body" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 12.5 }}>
              <div><span className="muted">Cadence:</span> <strong>{src.cadence}</strong></div>
              <div><span className="muted">Last Sync:</span> <strong className="mono">{src.lastSync}</strong></div>
              <div><span className="muted">Discovered:</span> <strong className="mono">{src.recordsDiscovered}</strong></div>
              <div><span className="muted">Drift Logged:</span> <strong className="mono">{src.driftLogged}</strong></div>
            </div>
          </section>
        ))}
      </div>

      {/* Asset Register Data Table */}
      <section className="panel">
        <div className="filter-bar">
          <div className="filter-pills">
            <button type="button" className={`filter-pill ${filter === 'ALL' ? 'is-active' : ''}`} onClick={() => setFilter('ALL')}>
              All Assets ({assets.length})
            </button>
            <button type="button" className={`filter-pill ${filter === 'RISK' ? 'is-active' : ''}`} onClick={() => setFilter('RISK')}>
              Defender High Exposure ({assets.filter((a) => a.defenderExposure === 'High' || a.defenderExposure === 'Critical').length})
            </button>
            <button type="button" className={`filter-pill ${filter === 'NONCOMPLIANT' ? 'is-active' : ''}`} onClick={() => setFilter('NONCOMPLIANT')}>
              Intune Non-Compliant ({assets.filter((a) => a.compliance === 'Non-Compliant').length})
            </button>
          </div>
          <input
            className="input"
            style={{ width: 240, minHeight: 30, paddingBlock: 4 }}
            type="search"
            placeholder="Filter tag, serial, user…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter assets"
          />
        </div>

        <div className="panel__body panel__body--flush table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset Tag</th>
                <th>Device / Licence</th>
                <th>Assigned To</th>
                <th>Intune Compliance</th>
                <th>Defender Exposure</th>
                <th>OS / Warranty</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td className="mono">
                    <strong style={{ color: 'var(--color-accent)' }}>{a.assetTag}</strong>
                    <div className="muted" style={{ fontSize: 11 }}>{a.serialNumber}</div>
                  </td>
                  <td>
                    <strong style={{ color: 'var(--color-ink)' }}>{a.name}</strong>
                    <div className="muted" style={{ fontSize: 11.5 }}>{a.manufacturer} {a.model} · {a.assetType}</div>
                  </td>
                  <td>
                    <div style={{ color: 'var(--color-ink)' }}>{a.assignedUser}</div>
                    <div className="muted" style={{ fontSize: 11 }}>{a.businessUnit}</div>
                  </td>
                  <td>
                    <span className={`pill ${a.compliance === 'Compliant' ? 'pill--ok' : 'pill--danger'}`}>
                      <span className="pill__dot" /> {a.compliance}
                    </span>
                  </td>
                  <td>
                    <span className={`pill ${a.defenderExposure === 'Low' ? 'pill--ok' : a.defenderExposure === 'Medium' ? 'pill--warn' : 'pill--danger'}`}>
                      <span className="pill__dot" /> {a.defenderExposure}
                    </span>
                  </td>
                  <td className="mono" style={{ fontSize: 11.5 }}>
                    <div>{a.osVersion}</div>
                    <div className="muted">Warranty: {a.warrantyEnd}</div>
                  </td>
                  <td>
                    {a.compliance === 'Non-Compliant' || a.defenderExposure === 'High' || a.defenderExposure === 'Critical' ? (
                      <button type="button" className="btn btn--danger btn--sm" onClick={() => onCreateRemediationTicket(a)}>
                        <ShieldAlert size={12} aria-hidden="true" /> Remediate
                      </button>
                    ) : (
                      <span className="mono muted" style={{ fontSize: 11 }}>Synced {a.lastSynced}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
