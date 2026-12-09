import React, { useState } from 'react';
import { CheckCircle2, Clock, Play, Workflow } from 'lucide-react';
import flowsCatalog from '../data/flows-catalog.json';

interface FlowMeta {
  file: string;
  id: string;
  displayName: string;
  category: string;
  description: string;
  triggerSummary: string;
  envVarsUsed: string[];
  connectors: string[];
  actionCount: number;
}

const STREAM_STEPS = [
  { id: 1, title: 'Validate conditional answers', kind: 'Pre-Check', owner: 'Automation Engine' },
  { id: 2, title: 'External manager sign-off (Portal)', kind: 'Approval Gate', owner: 'External Contact' },
  { id: 3, title: 'Provision Entra ID user & groups', kind: 'Runbook Webhook', owner: 'Azure Automation' },
  { id: 4, title: 'Parallel IT / HR / Facilities tasks', kind: 'Work Items', owner: 'Fulfilment Teams' },
  { id: 5, title: 'Wait until Day-1 start date', kind: 'Stateful Timer', owner: 'wp_automationrun' },
  { id: 6, title: 'Day-1 Teams welcome & MFA guide', kind: 'Teams Action', owner: 'Power Automate' },
  { id: 7, title: 'Day-30 probation check-in', kind: 'Long Delay (30d+)', owner: 'Service Desk' },
  { id: 8, title: 'Close parent request & send CSAT', kind: 'Post-Step', owner: 'Automation Engine' },
];

export const AutomationStudio: React.FC = () => {
  const flows = flowsCatalog as FlowMeta[];
  const [selectedFlow, setSelectedFlow] = useState<FlowMeta>(flows[0]);
  const [streamStep, setStreamStep] = useState<number>(4);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Power Automate &amp; Automation Streams</h1>
          <p className="page-head__sub">
            {flows.length} source-controlled Cloud Flows (including Intune, Defender &amp; Entra ID discovery) plus stateful Dataverse Automation Streams for 50+ step processes
          </p>
        </div>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => setStreamStep((s) => (s >= STREAM_STEPS.length ? 1 : s + 1))}
        >
          <Play size={13} aria-hidden="true" /> {streamStep >= STREAM_STEPS.length ? 'Restart Stream' : 'Advance Stream Step'}
        </button>
      </div>

      {/* Stateful Stream Steps */}
      <section className="panel" style={{ marginBottom: 'var(--space-sm)' }}>
        <div className="panel__head">
          <h2 className="panel__title">Active Long-Running Stream: New Employee Onboarding (Step {streamStep} of {STREAM_STEPS.length})</h2>
          <span className="mono muted" style={{ fontSize: 11 }}>wp_automationstream · Exceeds 30-day flow limit</span>
        </div>
        <div className="panel__body grid-kpi" style={{ marginBottom: 0 }}>
          {STREAM_STEPS.slice(0, 5).map((st) => {
            const done = st.id < streamStep;
            const active = st.id === streamStep;
            return (
              <div
                key={st.id}
                className="kpi"
                style={{
                  borderColor: active ? 'var(--color-accent)' : done ? 'var(--color-ok-border)' : 'var(--color-rule)',
                  backgroundColor: active ? 'var(--color-accent-soft)' : 'var(--color-paper)',
                }}
              >
                <div className="kpi__label">
                  <span className="mono">0{st.id}</span>
                  <span className={`pill ${done ? 'pill--ok' : active ? 'pill--accent' : ''}`}>
                    {done ? <><CheckCircle2 size={10} aria-hidden="true" /> Done</> : active ? <><Clock size={10} aria-hidden="true" /> Active</> : 'Queued'}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-ink)', marginTop: 6 }}>{st.title}</div>
                <div className="mono muted" style={{ fontSize: 11, marginTop: 4 }}>{st.kind}</div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid-cockpit">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Shipped Power Automate Cloud Flows ({flows.length})</h2>
            <span className="mono muted" style={{ fontSize: 11 }}>solution/src/Workflows/</span>
          </div>
          <div className="panel__body panel__body--flush table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Flow Name</th>
                  <th>Category</th>
                  <th>Connectors</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {flows.map((f) => (
                  <tr
                    key={f.id}
                    className={`is-clickable ${selectedFlow.id === f.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedFlow(f)}
                  >
                    <td>
                      <strong style={{ color: 'var(--color-ink)' }}>{f.displayName.replace('Waypost — ', '')}</strong>
                      <div className="mono muted" style={{ fontSize: 11 }}>{f.file}</div>
                    </td>
                    <td><span className="pill">{f.category}</span></td>
                    <td className="mono num">{f.connectors.length}</td>
                    <td className="mono num">{f.actionCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="panel">
          <div className="panel__head">
            <div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Workflow size={12} aria-hidden="true" /> {selectedFlow.file}
              </div>
              <h2 className="panel__title" style={{ marginTop: 2 }}>{selectedFlow.displayName}</h2>
            </div>
          </div>
          <div className="panel__body list-rows">
            <div className="list-row"><p style={{ fontSize: 13 }}>{selectedFlow.description}</p></div>
            <div className="list-row">
              <div className="mono muted" style={{ fontSize: 10.5 }}>TRIGGER</div>
              <strong style={{ color: 'var(--color-ink)', fontSize: 13 }}>{selectedFlow.triggerSummary}</strong>
            </div>
            <div className="list-row">
              <div className="mono muted" style={{ fontSize: 10.5, marginBottom: 6 }}>CONNECTION REFERENCES</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selectedFlow.connectors.map((c) => <span key={c} className="pill pill--accent mono">{c}</span>)}
              </div>
            </div>
            <div className="list-row">
              <div className="mono muted" style={{ fontSize: 10.5, marginBottom: 6 }}>ENVIRONMENT VARIABLES</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selectedFlow.envVarsUsed.length === 0 ? (
                  <span className="muted" style={{ fontSize: 12 }}>None required (Managed Identity / Dataverse native)</span>
                ) : (
                  selectedFlow.envVarsUsed.map((ev) => <span key={ev} className="pill pill--warn mono">{ev}</span>)
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
