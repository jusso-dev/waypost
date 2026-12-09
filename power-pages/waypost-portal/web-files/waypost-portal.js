/**
 * Waypost Power Pages Portal progressive enhancement:
 * - Live Knowledge Deflection via Power Pages Web API
 * - Conditional Question Schema renderer for Request Offerings
 * - SafeAjax Dataverse Web API submission for Tickets, Approvals, and CSAT
 */
(function () {
  async function getAntiForgeryToken() {
    if (window.shell && typeof window.shell.getTokenDeferred === 'function') {
      return new Promise((resolve) => window.shell.getTokenDeferred().done(resolve));
    }
    return '';
  }

  async function dataverseRequest(url, method, body) {
    const token = await getAntiForgeryToken();
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        __RequestVerificationToken: token,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`Dataverse Web API error (${res.status})`);
    return res.status === 204 ? null : res.json();
  }

  // Live Knowledge Deflection on title input
  const titleInput = document.getElementById('wp-title-input');
  const deflectionBox = document.getElementById('wp-deflection-box');
  const deflectionList = document.getElementById('wp-deflection-list');
  let debounceTimer;

  if (titleInput && deflectionBox && deflectionList) {
    titleInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      const q = titleInput.value.trim();
      if (q.length < 4) {
        deflectionBox.hidden = true;
        return;
      }
      debounceTimer = setTimeout(async () => {
        try {
          const safeQ = q.replace(/'/g, "''");
          const data = await dataverseRequest(
            `/_api/wp_knowledgearticles?$top=4&$filter=wp_kbstatus eq 11602 and contains(wp_title,'${encodeURIComponent(safeQ)}')`,
            'GET'
          );
          const items = (data && data.value) || [];
          if (!items.length) {
            deflectionBox.hidden = true;
            return;
          }
          deflectionList.innerHTML = items
            .map((a) => `<li><strong>${a.wp_articlenumber}:</strong> ${a.wp_title}</li>`)
            .join('');
          deflectionBox.hidden = false;
        } catch {
          deflectionBox.hidden = true;
        }
      }, 300);
    });
  }

  // Conditional Request Offering Question Renderer
  const typeSelect = document.getElementById('wp-ticket-type');
  const offeringGroup = document.getElementById('wp-offering-group');
  const offeringSelect = document.getElementById('wp-offering-select');
  const questionHost = document.getElementById('wp-conditional-questions');

  if (typeSelect && offeringGroup) {
    typeSelect.addEventListener('change', () => {
      offeringGroup.hidden = typeSelect.value !== '10001';
      if (offeringGroup.hidden && questionHost) questionHost.innerHTML = '';
    });
  }

  if (offeringSelect && questionHost) {
    offeringSelect.addEventListener('change', () => {
      const opt = offeringSelect.selectedOptions[0];
      const raw = opt && opt.getAttribute('data-schema');
      if (!raw) {
        questionHost.innerHTML = '';
        return;
      }
      try {
        const schema = JSON.parse(raw);
        questionHost.innerHTML = (schema.questions || [])
          .map(
            (q) => `<label data-qid="${q.id}" ${q.showWhen ? `data-show-when='${JSON.stringify(q.showWhen)}'` : ''}>
              ${q.label}
              ${
                q.type === 'select'
                  ? `<select name="q_${q.id}">${(q.options || []).map((o) => `<option value="${o}">${o}</option>`).join('')}</select>`
                  : `<input type="${q.type || 'text'}" name="q_${q.id}" />`
              }
            </label>`
          )
          .join('');
      } catch {
        questionHost.innerHTML = '';
      }
    });
  }

  // External Portal Approval buttons
  document.querySelectorAll('.wp-approve-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('[data-approval-id]');
      const id = card.getAttribute('data-approval-id');
      const decision = Number(btn.getAttribute('data-decision'));
      const comments = (card.querySelector('.wp-approval-note') || {}).value || '';
      await dataverseRequest(`/_api/wp_approvalsteps(${id})`, 'PATCH', {
        wp_decision: decision,
        wp_comments: comments,
        wp_decidedon: new Date().toISOString(),
      });
      card.innerHTML = `<p>Decision recorded. Thank you.</p>`;
    });
  });
})();
