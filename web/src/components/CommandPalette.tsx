import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Ticket } from '../data/demoData';
import flowsCatalog from '../data/flows-catalog.json';
import modelData from '../data/dataverse-model.json';

export interface CommandAction {
  id: string;
  group: 'Workspaces' | 'Active Tickets' | 'Power Automate Flows' | 'Dataverse Tables' | 'Quick Actions';
  label: string;
  meta: string;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  tickets: Ticket[];
  onNavigateTab: (tab: 'agent' | 'portal' | 'automation' | 'analytics' | 'deploy') => void;
  onSelectTicket: (ticketId: string) => void;
  onSimulateEvent: () => void;
}

export const CommandPalette: React.FC<Props> = ({
  open,
  onClose,
  tickets,
  onNavigateTab,
  onSelectTicket,
  onSimulateEvent,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandAction[]>(() => {
    const base: CommandAction[] = [
      { id: 'ws-agent', group: 'Workspaces', label: 'Dynamics 365 Agent Workspace', meta: 'Tickets · PCF Panes · Kanban · CMDB', run: () => onNavigateTab('agent') },
      { id: 'ws-portal', group: 'Workspaces', label: 'Power Pages Self-Service Portal', meta: 'Deflection · Catalogue · Approvals', run: () => onNavigateTab('portal') },
      { id: 'ws-auto', group: 'Workspaces', label: 'Power Automate & Automation Streams', meta: '12 Cloud Flows · Stateful DAG', run: () => onNavigateTab('automation') },
      { id: 'ws-bi', group: 'Workspaces', label: 'Power BI Direct-to-Dataverse Analytics', meta: 'SLA · Availability · Entitlements', run: () => onNavigateTab('analytics') },
      { id: 'ws-deploy', group: 'Workspaces', label: 'Deploy & 25-Table Schema Explorer', meta: 'PAC CLI · .zip Downloads', run: () => onNavigateTab('deploy') },
      { id: 'act-event', group: 'Quick Actions', label: 'Simulate Critical Monitoring Webhook Event', meta: 'Creates P1 Incident + Tags CI', run: () => { onNavigateTab('agent'); onSimulateEvent(); } },
      { id: 'act-dl', group: 'Quick Actions', label: 'Download Waypost_Core_Unmanaged.zip', meta: 'Dataverse Solution Package', run: () => { window.location.href = './downloads/Waypost_Core_Unmanaged.zip'; } },
    ];

    const ticketItems: CommandAction[] = tickets.slice(0, 6).map((t) => ({
      id: `t-${t.id}`,
      group: 'Active Tickets',
      label: `${t.number} — ${t.title}`,
      meta: `${t.priority} · ${t.stage}`,
      run: () => {
        onNavigateTab('agent');
        onSelectTicket(t.id);
      },
    }));

    const flowItems: CommandAction[] = (flowsCatalog as { id: string; displayName: string; category: string }[]).map(
      (f) => ({
        id: `f-${f.id}`,
        group: 'Power Automate Flows',
        label: f.displayName.replace('Waypost — ', ''),
        meta: f.category,
        run: () => onNavigateTab('automation'),
      })
    );

    const tableItems: CommandAction[] = (modelData.entities as { logicalName: string; displayName: string }[])
      .slice(0, 10)
      .map((e) => ({
        id: `e-${e.logicalName}`,
        group: 'Dataverse Tables',
        label: `${e.logicalName} (${e.displayName})`,
        meta: 'Dataverse Entity',
        run: () => onNavigateTab('deploy'),
      }));

    return [...base, ...ticketItems, ...flowItems, ...tableItems];
  }, [tickets, onNavigateTab, onSelectTicket, onSimulateEvent]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  const groups = Array.from(new Set(filtered.map((i) => i.group)));

  return (
    <div className="cmdk">
      <div className="cmdk__backdrop" onClick={onClose} aria-hidden="true" />
      <div className="cmdk__panel" role="dialog" aria-modal="true" aria-label="Waypost command palette">
        <div className="cmdk__field">
          <Search size={16} className="muted" aria-hidden="true" />
          <input
            ref={inputRef}
            className="cmdk__input"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to workspace, ticket, Power Automate flow, or Dataverse table…"
            aria-label="Search commands"
          />
          <kbd>esc</kbd>
        </div>

        <div className="cmdk__results" role="listbox">
          {filtered.length === 0 ? (
            <div style={{ padding: '1.25rem', textAlign: 'center' }} className="muted">
              No matches for &ldquo;{query}&rdquo;. Try searching &ldquo;SLA&rdquo;, &ldquo;VPN&rdquo;, or &ldquo;wp_ticket&rdquo;.
            </div>
          ) : (
            groups.map((grp) => (
              <div key={grp}>
                <div className="cmdk__group">{grp}</div>
                {filtered
                  .filter((i) => i.group === grp)
                  .map((item) => {
                    const idx = filtered.indexOf(item);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={idx === activeIndex}
                        className={`cmdk__item ${idx === activeIndex ? 'is-active' : ''}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          item.run();
                          onClose();
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>{item.label}</span>
                        <span className="mono muted" style={{ fontSize: 11 }}>{item.meta}</span>
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>

        <div className="cmdk__foot">
          <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
};
