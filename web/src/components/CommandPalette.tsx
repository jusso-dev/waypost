import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { AssetRecord, Ticket } from '../data/demoData';
import flowsCatalog from '../data/flows-catalog.json';

interface CommandAction {
  id: string;
  group: 'Navigation' | 'Active Tickets' | 'Managed Assets' | 'Power Automate Flows' | 'Quick Actions';
  label: string;
  meta: string;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  tickets: Ticket[];
  assets: AssetRecord[];
  onNavigateView: (view: string) => void;
  onOpenTicket: (ticketId: string) => void;
  onOpenNewDrawer: () => void;
  onRunDiscovery: () => void;
}

export const CommandPalette: React.FC<Props> = ({
  open,
  onClose,
  tickets,
  assets,
  onNavigateView,
  onOpenTicket,
  onOpenNewDrawer,
  onRunDiscovery,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandAction[]>(() => {
    const navs: CommandAction[] = [
      { id: 'n-home', group: 'Navigation', label: 'Operations Home', meta: 'KPIs & Work Queue', run: () => onNavigateView('home') },
      { id: 'n-tickets', group: 'Navigation', label: 'Incidents & Service Requests', meta: 'wp_ticket queue', run: () => onNavigateView('tickets') },
      { id: 'n-changes', group: 'Navigation', label: 'Change Calendar & Kanban', meta: 'CAB & Work Plans', run: () => onNavigateView('changes') },
      { id: 'n-problems', group: 'Navigation', label: 'Problems & Known Errors (KEDB)', meta: 'wp_problem', run: () => onNavigateView('problems') },
      { id: 'n-approvals', group: 'Navigation', label: 'Master Approvals', meta: 'Teams · Email · Portal', run: () => onNavigateView('approvals') },
      { id: 'n-cmdb', group: 'Navigation', label: 'CMDB Service Dependency Topology', meta: 'Interactive Impact Map', run: () => onNavigateView('cmdb') },
      { id: 'n-assets', group: 'Navigation', label: 'Asset Register & Microsoft Discovery', meta: 'Intune · Defender · Entra', run: () => onNavigateView('assets') },
      { id: 'n-portal', group: 'Navigation', label: 'Power Pages Self-Service Portal', meta: 'Deflection & Catalogue', run: () => onNavigateView('portal') },
      { id: 'n-flows', group: 'Navigation', label: 'Power Automate & Automation Streams', meta: '15 Cloud Flows', run: () => onNavigateView('automation') },
      { id: 'n-bi', group: 'Navigation', label: 'Power BI Analytics', meta: 'Direct-to-Dataverse', run: () => onNavigateView('analytics') },
      { id: 'n-mig', group: 'Navigation', label: 'ITSM Migration Studio', meta: 'CSV / JSON Legacy Importer', run: () => onNavigateView('migration') },
      { id: 'n-deploy', group: 'Navigation', label: 'Dataverse Schema & Deploy (.zip)', meta: '28 Tables · PAC CLI', run: () => onNavigateView('deploy') },
    ];

    const quick: CommandAction[] = [
      { id: 'q-new', group: 'Quick Actions', label: 'Create New Incident or Service Request', meta: 'Slide-over form', run: onOpenNewDrawer },
      { id: 'q-disc', group: 'Quick Actions', label: 'Run Microsoft Intune & Defender Discovery Sync', meta: 'Sync wp_asset & CI drift', run: () => { onNavigateView('assets'); onRunDiscovery(); } },
    ];

    const ticketItems: CommandAction[] = tickets.map((t) => ({
      id: `t-${t.id}`,
      group: 'Active Tickets',
      label: `${t.number} — ${t.title}`,
      meta: `${t.priority} · ${t.stage}`,
      run: () => onOpenTicket(t.id),
    }));

    const assetItems: CommandAction[] = assets.map((a) => ({
      id: `a-${a.id}`,
      group: 'Managed Assets',
      label: `${a.assetTag} — ${a.name}`,
      meta: `${a.compliance} · Defender: ${a.defenderExposure}`,
      run: () => onNavigateView('assets'),
    }));

    const flowItems: CommandAction[] = (flowsCatalog as { id: string; displayName: string; category: string }[]).map((f) => ({
      id: `f-${f.id}`,
      group: 'Power Automate Flows',
      label: f.displayName.replace('Waypost — ', ''),
      meta: f.category,
      run: () => onNavigateView('automation'),
    }));

    return [...quick, ...navs, ...ticketItems, ...assetItems, ...flowItems];
  }, [tickets, assets, onNavigateView, onOpenTicket, onOpenNewDrawer, onRunDiscovery]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items
      .filter((i) => i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q) || i.group.toLowerCase().includes(q))
      .slice(0, 14);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(filtered.length - 1, i + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(0, i - 1)); }
      else if (e.key === 'Enter' && filtered[activeIndex]) { e.preventDefault(); filtered[activeIndex].run(); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  const groups = Array.from(new Set(filtered.map((i) => i.group)));

  return (
    <div className="cmdk">
      <div className="cmdk__backdrop" onClick={onClose} aria-hidden="true" />
      <div className="cmdk__panel" role="dialog" aria-modal="true" aria-label="Global workspace search">
        <div className="cmdk__field">
          <Search size={15} className="muted" aria-hidden="true" />
          <input
            ref={inputRef}
            className="cmdk__input"
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
            placeholder="Search tickets, assets, Intune/Defender flows, migration, or CMDB…"
          />
          <kbd>esc</kbd>
        </div>
        <div className="cmdk__results" role="listbox">
          {filtered.length === 0 ? (
            <div style={{ padding: '1rem', textAlign: 'center' }} className="muted">
              No matches for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            groups.map((grp) => (
              <div key={grp}>
                <div className="cmdk__group">{grp}</div>
                {filtered.filter((i) => i.group === grp).map((item) => {
                  const idx = filtered.indexOf(item);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={idx === activeIndex}
                      className={`cmdk__item ${idx === activeIndex ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => { item.run(); onClose(); }}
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
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
};
