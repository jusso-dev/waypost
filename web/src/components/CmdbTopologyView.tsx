import React, { useMemo, useState } from 'react';
import { ConfigurationItem, ServiceItem } from '../data/demoData';

interface Props {
  cis: ConfigurationItem[];
  services: ServiceItem[];
}

const NODE_POS: Record<string, { x: number; y: number }> = {
  'ci-app-01': { x: 40, y: 24 },
  'ci-endpt-01': { x: 420, y: 24 },
  'ci-db-01': { x: 40, y: 132 },
  'ci-gw-01': { x: 420, y: 132 },
  'ci-id-01': { x: 230, y: 232 },
};

export const CmdbTopologyView: React.FC<Props> = ({ cis, services }) => {
  const [selectedId, setSelectedId] = useState<string>(cis[1]?.id ?? cis[0]?.id ?? '');

  const selectedCi = cis.find((c) => c.id === selectedId) || cis[0];

  // Recursively compute all downstream impacted CIs if selectedId fails
  const impactedIds = useMemo(() => {
    const out = new Set<string>();
    const queue = [selectedId];
    while (queue.length) {
      const cur = queue.shift()!;
      for (const c of cis) {
        if (c.dependsOn.includes(cur) && !out.has(c.id)) {
          out.add(c.id);
          queue.push(c.id);
        }
      }
    }
    return out;
  }, [cis, selectedId]);

  const edges = useMemo(() => {
    const list: { from: string; to: string; impacted: boolean }[] = [];
    for (const c of cis) {
      for (const dep of c.dependsOn) {
        const isImpacted = dep === selectedId || impactedIds.has(dep);
        list.push({ from: c.id, to: dep, impacted: isImpacted && (impactedIds.has(c.id) || dep === selectedId) });
      }
    }
    return list;
  }, [cis, selectedId, impactedIds]);

  const impactedServices = services.filter(
    (s) => s.id === selectedCi?.serviceId || cis.some((c) => impactedIds.has(c.id) && c.serviceId === s.id)
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">CMDB &amp; Service Dependency Topology</h1>
          <p className="page-head__sub">
            Click any Configuration Item node to trace downstream service blast radius and inspect before/after audit diffs
          </p>
        </div>
        <span className="pill pill--info mono">Dataverse wp_configurationitem · wp_cirelationship</span>
      </div>

      <div className="grid-cockpit">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Live Service-to-CI Impact Map</h2>
            <span className="muted" style={{ fontSize: 11.5 }}>
              Selected: <span className="mono">{selectedCi?.tag}</span> · {impactedIds.size} downstream CI(s) impacted
            </span>
          </div>
          <div className="panel__body">
            <div className="topo-canvas">
              <svg className="topo-svg" viewBox="0 0 650 310" role="img" aria-label="CMDB dependency graph">
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
                  </marker>
                </defs>

                {edges.map((e, i) => {
                  const p1 = NODE_POS[e.from];
                  const p2 = NODE_POS[e.to];
                  if (!p1 || !p2) return null;
                  const x1 = p1.x + 95;
                  const y1 = p1.y + 52;
                  const x2 = p2.x + 95;
                  const y2 = p2.y;
                  const midY = (y1 + y2) / 2;
                  return (
                    <path
                      key={i}
                      className={`topo-edge ${e.impacted ? 'is-impacted' : ''}`}
                      d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                      markerEnd="url(#arrow)"
                    />
                  );
                })}

                {cis.map((ci) => {
                  const pos = NODE_POS[ci.id];
                  if (!pos) return null;
                  const isSel = ci.id === selectedId;
                  const isImp = impactedIds.has(ci.id);
                  return (
                    <g
                      key={ci.id}
                      className={`topo-node ${isSel ? 'is-selected' : isImp ? 'is-impacted' : ''}`}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      onClick={() => setSelectedId(ci.id)}
                    >
                      <rect width="190" height="54" />
                      <text x="10" y="18" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="currentColor" opacity="0.7">
                        {ci.tag} · {ci.discoverySource.replace('Microsoft ', '')}
                      </text>
                      <text x="10" y="35" fontSize="12" fontWeight="600" fontFamily="IBM Plex Sans, sans-serif" fill="currentColor">
                        {ci.name.length > 24 ? `${ci.name.slice(0, 23)}…` : ci.name}
                      </text>
                      <text x="10" y="48" fontSize="9.5" fontFamily="IBM Plex Sans, sans-serif" fill="currentColor" opacity="0.65">
                        {ci.ciClass} · {ci.region}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </section>

        {selectedCi && (
          <aside className="panel">
            <div className="panel__head">
              <div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>{selectedCi.tag}</div>
                <h2 className="panel__title">{selectedCi.name}</h2>
              </div>
              <span className="pill">{selectedCi.discoverySource}</span>
            </div>
            <div className="panel__body list-rows">
              <div className="list-row">
                <div className="mono muted" style={{ fontSize: 10.5, marginBottom: 4 }}>IMPACTED BUSINESS SERVICES ({impactedServices.length})</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {impactedServices.map((s) => (
                    <span key={s.id} className={`pill ${s.health === 'Operational' ? 'pill--ok' : 'pill--warn'}`}>
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="list-row">
                <div className="mono muted" style={{ fontSize: 10.5, marginBottom: 4 }}>CI DETAILS</div>
                <div style={{ fontSize: 13 }}>
                  <strong>Class:</strong> {selectedCi.ciClass} · <strong>Region:</strong> {selectedCi.region} · <strong>Env:</strong> {selectedCi.environment}
                </div>
              </div>

              <div className="list-row">
                <div className="mono muted" style={{ fontSize: 10.5, marginBottom: 6 }}>BEFORE / AFTER CI DRIFT AUDIT (wp_ciauditlog)</div>
                {selectedCi.auditLog.map((log, idx) => (
                  <div key={idx} style={{ marginBottom: 8 }}>
                    <div className="mono muted" style={{ fontSize: 11 }}>{log.at} · {log.source}</div>
                    <div className="mono" style={{ fontSize: 12, color: 'var(--color-danger)', marginTop: 2 }}>− {log.before}</div>
                    <div className="mono" style={{ fontSize: 12, color: 'var(--color-ok)' }}>+ {log.after}</div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
