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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      {/* Stateful Long-Running Automation Stream */}
      <section className="surface">
        <div className="surface__head">
          <div>
            <h3 className="surface__title">Long-Running Automation Streams (<span className="mono">wp_automationstream</span>)</h3>
            <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              Stores DAG progress in Dataverse so 50+ step, multi-month processes never hit 30-day Power Automate run timeouts.
            </span>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => setStreamStep((s) => (s >= STREAM_STEPS.length ? 1 : s + 1))}
          >
            <Play size={13} aria-hidden="true" />
            {streamStep >= STREAM_STEPS.length ? 'Restart Stream' : 'Advance Step'}
          </button>
        </div>

        <div className="grid-4">
          {STREAM_STEPS.map((st) => {
            const done = st.id < streamStep;
            const active = st.id === streamStep;
            return (
              <div
                key={st.id}
                className="kanban__item"
                style={{
                  borderColor: active ? 'var(--color-accent)' : done ? 'var(--color-ok)' : 'var(--color-rule)',
                  backgroundColor: active ? 'var(--color-accent-soft)' : 'var(--color-paper)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>0{st.id}</span>
                  <span className={`tag ${done ? 'tag--ok' : active ? 'tag--accent' : ''}`}>
                    {done ? <><CheckCircle2 size={11} aria-hidden="true" /> Done</> : active ? <><Clock size={11} aria-hidden="true" /> Active</> : 'Queued'}
                  </span>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 6, fontSize: 'var(--text-sm)' }}>
                  {st.title}
                </div>
                <div className="mono muted" style={{ fontSize: 11, marginTop: 4 }}>
                  {st.kind} · {st.owner}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 12 Power Automate Cloud Flows */}
      <div className="split-pane">
        <section className="surface">
          <div className="surface__head">
            <div>
              <h3 className="surface__title">12 Shipped Power Automate Cloud Flows</h3>
              <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                Source-controlled JSON in <span className="mono">solution/src/Workflows/</span>
              </span>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Flow</th>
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
                    <td><span className="tag">{f.category}</span></td>
                    <td className="mono num">{f.connectors.length}</td>
                    <td className="mono num">{f.actionCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="surface">
          <div className="surface__head">
            <div>
              <div className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--color-accent)' }}>
                <Workflow size={13} aria-hidden="true" /> {selectedFlow.file}
              </div>
              <h3 className="surface__title" style={{ marginTop: 2 }}>{selectedFlow.displayName}</h3>
            </div>
          </div>

          <div className="row-list">
            <div className="row-item">
              <p style={{ fontSize: 'var(--text-sm)' }}>{selectedFlow.description}</p>
            </div>
            <div className="row-item">
              <div className="mono muted" style={{ fontSize: 11 }}>TRIGGER</div>
              <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 2 }}>{selectedFlow.triggerSummary}</div>
            </div>
            <div className="row-item">
              <div className="mono muted" style={{ fontSize: 11, marginBottom: 6 }}>CONNECTION REFERENCES</div>
              <div className="toolbar__group">
                {selectedFlow.connectors.map((c) => (
                  <span key={c} className="tag tag--accent mono">{c}</span>
                ))}
              </div>
            </div>
            <div className="row-item">
              <div className="mono muted" style={{ fontSize: 11, marginBottom: 6 }}>ENVIRONMENT VARIABLES</div>
              <div className="toolbar__group">
                {selectedFlow.envVarsUsed.length === 0 ? (
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>None required</span>
                ) : (
                  selectedFlow.envVarsUsed.map((ev) => (
                    <span key={ev} className="tag tag--warn mono">{ev}</span>
                  ))
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
