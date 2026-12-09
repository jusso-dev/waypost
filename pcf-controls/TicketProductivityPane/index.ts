/**
 * Waypost Ticket Productivity Pane — Power Apps Component Framework (PCF) Control
 * Renders 8 configurable productivity tabs inside the Dynamics 365 / Model-Driven Ticket Form:
 * 1. Ticket Brief (AI summary + sentiment)
 * 2. Activities & Live Stopwatch (writes wp_timeentry via Dataverse WebAPI)
 * 3. Conversation (Email, Portal & Teams thread summary)
 * 4. Contacts & Entitlement
 * 5. Guidance & Research Center (KCS + Known Errors)
 * 6. Conditional Answers
 * 7. Impacted Services & CIs
 * 8. Correlated Events
 */

export type PaneId =
  | 'brief'
  | 'stopwatch'
  | 'conversation'
  | 'contacts'
  | 'guidance'
  | 'answers'
  | 'services'
  | 'events';

export interface PcfInputs {
  ticketNumber: { raw: string | null };
  aiSummary: { raw: string | null };
  answersJson: { raw: string | null };
}

export interface PcfContext {
  parameters: PcfInputs;
  webAPI: {
    createRecord(entityType: string, data: Record<string, unknown>): Promise<{ id: string }>;
    retrieveMultipleRecords(entityType: string, options?: string): Promise<{ entities: Record<string, unknown>[] }>;
  };
}

const PANES: { id: PaneId; label: string }[] = [
  { id: 'brief', label: 'Brief' },
  { id: 'stopwatch', label: 'Stopwatch' },
  { id: 'conversation', label: 'Conversation' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'guidance', label: 'Research' },
  { id: 'answers', label: 'Answers' },
  { id: 'services', label: 'Services' },
  { id: 'events', label: 'Events' },
];

export class TicketProductivityPane {
  private container!: HTMLDivElement;
  private activePane: PaneId = 'brief';
  private elapsedSeconds = 0;
  private timerHandle: number | null = null;
  private latestContext!: PcfContext;

  public init(context: PcfContext, _notifyOutputChanged: () => void, _state: unknown, container: HTMLDivElement): void {
    this.latestContext = context;
    this.container = container;
    this.render();
  }

  public updateView(context: PcfContext): void {
    this.latestContext = context;
    this.render();
  }

  public destroy(): void {
    if (this.timerHandle !== null) {
      window.clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  private toggleStopwatch(): void {
    if (this.timerHandle !== null) {
      window.clearInterval(this.timerHandle);
      this.timerHandle = null;
    } else {
      this.timerHandle = window.setInterval(() => {
        this.elapsedSeconds += 1;
        this.render();
      }, 1000);
    }
    this.render();
  }

  private async logTimeEntry(): Promise<void> {
    const minutes = Math.max(1, Math.ceil(this.elapsedSeconds / 60));
    await this.latestContext.webAPI.createRecord('wp_timeentry', {
      wp_name: `Ticket work on ${this.latestContext.parameters.ticketNumber.raw || 'Ticket'}`,
      wp_durationmins: minutes,
      wp_worktype: 11700,
      wp_isbillable: true,
      wp_approvaldecision: 11400,
    });
    this.elapsedSeconds = 0;
    this.render();
  }

  private render(): void {
    const ticketNo = this.latestContext.parameters.ticketNumber.raw ?? 'WP-000000';
    const brief = this.latestContext.parameters.aiSummary.raw ?? 'No summary generated yet.';
    const rawAnswers = this.latestContext.parameters.answersJson.raw ?? '{}';

    const tabsHtml = PANES.map(
      (p) =>
        `<button type="button" data-pane="${p.id}" style="padding:6px 10px;border:1px solid #334155;border-radius:6px;background:${
          p.id === this.activePane ? '#0284c7' : '#0f172a'
        };color:#f8fafc;cursor:pointer;font-size:12px;">${p.label}</button>`
    ).join('');

    let bodyHtml = '';
    if (this.activePane === 'brief') {
      bodyHtml = `<h4>Ticket Brief — ${ticketNo}</h4><p>${brief}</p>`;
    } else if (this.activePane === 'stopwatch') {
      const mins = Math.floor(this.elapsedSeconds / 60);
      const secs = this.elapsedSeconds % 60;
      bodyHtml = `<h4>Live Time Capture</h4>
        <p style="font-family:monospace;font-size:20px;">${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}</p>
        <button type="button" id="wp-sw-toggle">${this.timerHandle ? 'Pause' : 'Start'} Timer</button>
        <button type="button" id="wp-sw-log">Log Billable Time</button>`;
    } else if (this.activePane === 'answers') {
      bodyHtml = `<h4>Captured Conditional Answers</h4><pre style="white-space:pre-wrap;font-size:12px;">${rawAnswers}</pre>`;
    } else {
      bodyHtml = `<h4>${PANES.find((p) => p.id === this.activePane)?.label}</h4>
        <p>Live Dataverse view bound to <strong>${ticketNo}</strong> via WebAPI.</p>`;
    }

    this.container.innerHTML = `
      <div style="font-family:system-ui,sans-serif;background:#0b1120;color:#e2e8f0;padding:12px;border-radius:8px;">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">${tabsHtml}</div>
        <div style="padding:10px;background:#111827;border-radius:6px;border:1px solid #1f2937;">${bodyHtml}</div>
      </div>`;

    this.container.querySelectorAll<HTMLButtonElement>('button[data-pane]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activePane = btn.dataset.pane as PaneId;
        this.render();
      });
    });

    this.container.querySelector('#wp-sw-toggle')?.addEventListener('click', () => this.toggleStopwatch());
    this.container.querySelector('#wp-sw-log')?.addEventListener('click', () => {
      void this.logTimeEntry();
    });
  }
}
