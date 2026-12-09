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
  { id: 1, title: 'Validate Conditional Request Answers', kind: 'Pre-Check', owner: 'Automation Engine' },
  { id: 2, title: 'External Manager Approval (Power Pages)', kind: 'Approval Gate', owner: 'External Contact' },
  { id: 3, title: 'Provision Entra ID User & Security Groups', kind: 'Runbook Webhook', owner: 'Azure Automation' },
  { id: 4, title: 'Parallel: Ship Laptop (IT) + Payroll Setup (HR) + Access Card (Facilities)', kind: 'Parallel Work Items', owner: 'IT / HR / Facilities' },
  { id: 5, title: 'Wait Until Day 1 Start Date (Stateful Dataverse Timer)', kind: 'Long Delay (>30d Safe)', owner: 'wp_automationrun' },
  { id: 6, title: 'Day-1 Welcome Message in Teams + MFA Guide', kind: 'Teams Connector', owner: 'Power Automate' },
  { id: 7, title: 'Day-30 Probation Equipment & Access Check-In', kind: 'Long Delay (30 Days)', owner: 'Service Desk' },
  { id: 8, title: 'Close Parent Request & Dispatch CSAT Survey', kind: 'Post-Step', owner: 'Automation Engine' },
];

export const AutomationStudio: React.FC = () => {
  const flows = flowsCatalog as FlowMeta[];
  const [selectedFlow, setSelectedFlow] = useState<FlowMeta>(flows[0]);
  const [streamStep, setStreamStep] = useState<number>(4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Long-Running Automation Stream Visualizer */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Dataverse Long-Running Automation Streams (<span className="mono">wp_automationstream</span>)</h2>
            <span className="muted">
              Persists multi-step workflow state in Dataverse so 50+ step, multi-month processes never hit standard 30-day Power Automate run limits.
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setStreamStep((s) => (s >= STREAM_STEPS.length ? 1 : s + 1))}
            >
              <Play size={13} /> {streamStep >= STREAM_STEPS.length ? 'Restart Stream' : 'Advance Next Step'}
            </button>
          </div>
        </div>

        <div className="grid-4">
          {STREAM_STEPS.map((st) => {
            const done = st.id < streamStep;
            const active = st.id === streamStep;
            return (
              <div
                key={st.id}
                className="kanban-card"
                style={{
                  borderColor: active ? 'var(--accent)' : done ? 'rgba(34,197,94,0.45)' : 'var(--border)',
                  background: active ? 'rgba(56,189,248,0.08)' : 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>Step {st.id}</span>
                  <span className={`badge ${done ? 'badge-ok' : active ? 'badge-p3' : 'badge-p4'}`}>
                    {done ? <><CheckCircle2 size={11} /> Done</> : active ? <><Clock size={11} /> Active</> : 'Queued'}
                  </span>
                </div>
                <div style={{ fontWeight: 600, marginTop: 6 }}>{st.title}</div>
                <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
                  {st.kind} · {st.owner}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 12 Shipped Power Automate Cloud Flows */}
      <div className="split-workspace">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">12 Shipped Power Automate Cloud Flows</h3>
              <span className="muted">Every flow ships as source-controlled JSON in <span className="mono">solution/src/Workflows/</span></span>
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
                    className={`clickable ${selectedFlow.id === f.id ? 'selected-row' : ''}`}
                    onClick={() => setSelectedFlow(f)}
                  >
                    <td>
                      <strong>{f.displayName.replace('Waypost — ', '')}</strong>
                      <div className="mono muted" style={{ fontSize: 11 }}>{f.file}</div>
                    </td>
                    <td><span className="badge badge-purple">{f.category}</span></td>
                    <td className="muted" style={{ fontSize: 12 }}>{f.connectors.length}</td>
                    <td className="mono">{f.actionCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)', marginBottom: 6 }}>
            <Workflow size={16} />
            <span className="mono" style={{ fontSize: 12 }}>{selectedFlow.file}</span>
          </div>
          <h3 className="card-title">{selectedFlow.displayName}</h3>
          <p>{selectedFlow.description}</p>

          <div className="kanban-card" style={{ marginBottom: 10 }}>
            <div className="muted" style={{ fontSize: 11 }}>TRIGGER</div>
            <strong>{selectedFlow.triggerSummary}</strong>
          </div>

          <div className="kanban-card" style={{ marginBottom: 10 }}>
            <div className="muted" style={{ fontSize: 11 }}>CONNECTION REFERENCES</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {selectedFlow.connectors.map((c) => (
                <span key={c} className="badge badge-p3 mono">{c}</span>
              ))}
            </div>
          </div>

          <div className="kanban-card">
            <div className="muted" style={{ fontSize: 11 }}>ENVIRONMENT VARIABLES</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {selectedFlow.envVarsUsed.length === 0 ? (
                <span className="muted">None required</span>
              ) : (
                selectedFlow.envVarsUsed.map((ev) => (
                  <span key={ev} className="badge badge-warn mono">{ev}</span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
