/**
 * CodeForge Hackathons & Internships Pipeline Tracker
 * Manages career opportunities, application pipeline statuses,
 * deadline countdowns, and notes.
 */

(() => {
  const { store, escapeHtml, sanitizeUrl } = window.CodeForge;

let activeTab = 'internships'; // 'internships' | 'hackathons'

function renderOpportunitiesView() {
  const container = document.getElementById('view-opportunities');
  if (!container) return;

  const state = store.getState();
  const { opportunities } = state;
  const internships = opportunities?.internships || [];
  const hackathons = opportunities?.hackathons || [];

  container.innerHTML = `
    <!-- Top Action Bar -->
    <div style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(6, 182, 212, 0.08)); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: var(--radius-lg); padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
      <div>
        <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.2rem;">Opportunities & Application Pipeline</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">
          Track your applications and hackathon submissions systematically through every stage of the pipeline.
        </p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" id="btnAddNewHackathon">
          + Track Hackathon
        </button>
        <button class="btn btn-primary btn-sm" id="btnAddNewInternship">
          + Track Internship
        </button>
      </div>
    </div>

    <!-- Sub-navigation Tabs -->
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
      <button class="btn btn-sm ${activeTab === 'internships' ? 'btn-primary' : 'btn-secondary'}" id="tabInternshipsBtn">
        💼 Internships & Roles (${internships.length})
      </button>
      <button class="btn btn-sm ${activeTab === 'hackathons' ? 'btn-primary' : 'btn-secondary'}" id="tabHackathonsBtn">
        🏆 Hackathons & Competitions (${hackathons.length})
      </button>
    </div>

    <!-- Tab Content -->
    ${activeTab === 'internships' ? renderInternshipsTab(internships) : renderHackathonsTab(hackathons)}
  `;

  bindOpportunitiesEvents();
}

function renderInternshipsTab(internships) {
  const pipelineStages = ['Interested', 'Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

  return `
    <div class="card" style="padding: 0; overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem; min-width: 800px;">
        <thead>
          <tr style="background: var(--bg-surface-elevated); border-bottom: 1px solid var(--border-subtle); color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">
            <th style="padding: 0.85rem 1.25rem;">Company & Role</th>
            <th style="padding: 0.85rem 1rem;">Location / Remote</th>
            <th style="padding: 0.85rem 1rem;">Compensation</th>
            <th style="padding: 0.85rem 1rem;">Deadline</th>
            <th style="padding: 0.85rem 1rem;">Pipeline Status</th>
            <th style="padding: 0.85rem 1.25rem; text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${internships.length > 0 ? internships.map(item => {
            const safeLink = sanitizeUrl(item.link);
            return `
            <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.15s;" onmouseover="this.style.background='var(--bg-surface-subtle)'" onmouseout="this.style.background='transparent'">
              <td style="padding: 1rem 1.25rem;">
                <div style="font-weight: 700; color: var(--text-primary); font-size: 0.95rem;">${escapeHtml(item.company)}</div>
                <div style="font-size: 0.8rem; color: var(--forge-400);">${escapeHtml(item.role)}</div>
                ${item.notes ? `<div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.2rem;">📝 ${escapeHtml(item.notes)}</div>` : ''}
              </td>
              <td style="padding: 1rem 1rem;">
                <div style="font-size: 0.82rem;">${escapeHtml(item.location)}</div>
                ${item.remote ? `<span class="badge badge-platform" style="font-size: 0.68rem; margin-top: 0.2rem;">Remote Friendly</span>` : ''}
              </td>
              <td style="padding: 1rem 1rem; font-weight: 600; color: var(--success);">
                ${escapeHtml(item.stipend || 'Unspecified')}
              </td>
              <td style="padding: 1rem 1rem;">
                <div style="font-size: 0.82rem; font-weight: 600;">${escapeHtml(item.deadline || 'Rolling')}</div>
              </td>
              <td style="padding: 1rem 1rem;">
                <select class="form-select" data-action="update-internship-status" data-id="${escapeHtml(item.id)}" style="padding: 0.3rem 0.6rem; font-size: 0.78rem; width: auto; font-weight: 600;">
                  ${pipelineStages.map(stage => `
                    <option value="${stage}" ${item.status === stage ? 'selected' : ''}>${stage}</option>
                  `).join('')}
                </select>
              </td>
              <td style="padding: 1rem 1.25rem; text-align: right;">
                <div style="display: inline-flex; gap: 0.4rem;">
                  ${safeLink ? `<a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" style="padding: 0.25rem 0.55rem;">Apply &nearr;</a>` : ''}
                  <button class="btn btn-ghost btn-sm btn-icon-only" data-action="delete-internship" data-id="${escapeHtml(item.id)}" style="color: var(--danger);">🗑️</button>
                </div>
              </td>
            </tr>
          `;
          }).join('') : `
            <tr>
              <td colspan="6" style="padding: 3rem; text-align: center; color: var(--text-muted);">
                No internships tracked yet. Add targeted engineering openings to build your pipeline!
              </td>
            </tr>
          `}
        </tbody>
      </table>
    </div>
  `;
}

function renderHackathonsTab(hackathons) {
  const hackStages = ['Saved', 'Registered', 'Submitted', 'Won'];

  return `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem;">
      ${hackathons.length > 0 ? hackathons.map(h => {
        const safeLink = sanitizeUrl(h.link);
        return `
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.5rem;">
              <h3 style="font-size: 1.05rem; font-weight: 700;">${escapeHtml(h.name)}</h3>
              <select class="form-select" data-action="update-hackathon-status" data-id="${escapeHtml(h.id)}" style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.72rem; font-weight: 700;">
                ${hackStages.map(st => `<option value="${st}" ${h.status === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>

            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.6rem;">
              Organizer: <strong>${escapeHtml(h.organizer)}</strong> &bull; ${escapeHtml(h.mode)}${h.location ? ` (${escapeHtml(h.location)})` : ''}
            </div>

            <div style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
              🎯 <strong>Theme:</strong> ${escapeHtml(h.theme || 'Open Innovation')}
            </div>

            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem;">
              <span class="badge badge-platform">👥 ${escapeHtml(h.teamSize)}</span>
              <span class="badge badge-easy">💰 ${escapeHtml(h.prize)}</span>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
            <div style="font-size: 0.78rem; color: var(--text-muted);">
              Deadline: <strong>${escapeHtml(h.regDeadline || 'TBA')}</strong>
            </div>
            <div style="display: flex; gap: 0.4rem;">
              ${safeLink ? `<a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Website &nearr;</a>` : ''}
              <button class="btn btn-ghost btn-sm btn-icon-only" data-action="delete-hackathon" data-id="${escapeHtml(h.id)}" style="color: var(--danger);">🗑️</button>
            </div>
          </div>
        </div>
      `;
      }).join('') : `
        <div class="col-span-12 card" style="text-align: center; padding: 3rem;">
          <h3>No Hackathons Tracked</h3>
          <p style="color: var(--text-muted); margin: 0.5rem 0 1.5rem 0;">Track upcoming MLH, Devpost, or community hackathons to accelerate your team building experience.</p>
        </div>
      `}
    </div>
  `;
}

function bindOpportunitiesEvents() {
  // Tab buttons
  const tabInternships = document.getElementById('tabInternshipsBtn');
  if (tabInternships) {
    tabInternships.addEventListener('click', () => {
      activeTab = 'internships';
      renderOpportunitiesView();
    });
  }

  const tabHackathons = document.getElementById('tabHackathonsBtn');
  if (tabHackathons) {
    tabHackathons.addEventListener('click', () => {
      activeTab = 'hackathons';
      renderOpportunitiesView();
    });
  }

  // Add buttons
  const btnAddInternship = document.getElementById('btnAddNewInternship');
  if (btnAddInternship) {
    btnAddInternship.addEventListener('click', () => {
      window.openModal?.('modal-add-internship');
    });
  }

  const btnAddHackathon = document.getElementById('btnAddNewHackathon');
  if (btnAddHackathon) {
    btnAddHackathon.addEventListener('click', () => {
      window.openModal?.('modal-add-hackathon');
    });
  }

  // Update internship status
  document.querySelectorAll('[data-action="update-internship-status"]').forEach(select => {
    select.addEventListener('change', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      const val = e.target.value;
      store.update(state => {
        const item = state.opportunities.internships.find(i => i.id === id);
        if (item) item.status = val;
      });
      window.showToast?.(`Updated application status to ${val}`);
    });
  });

  // Update hackathon status
  document.querySelectorAll('[data-action="update-hackathon-status"]').forEach(select => {
    select.addEventListener('change', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      const val = e.target.value;
      store.update(state => {
        const item = state.opportunities.hackathons.find(h => h.id === id);
        if (item) item.status = val;
      });
      window.showToast?.(`Updated hackathon status to ${val}`);
    });
  });

  // Delete internship
  document.querySelectorAll('[data-action="delete-internship"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      if (confirm('Remove this internship application from tracker?')) {
        store.update(state => {
          state.opportunities.internships = state.opportunities.internships.filter(i => i.id !== id);
        });
        renderOpportunitiesView();
        window.showToast?.('Application removed');
      }
    });
  });

  // Delete hackathon
  document.querySelectorAll('[data-action="delete-hackathon"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      if (confirm('Remove this hackathon from tracker?')) {
        store.update(state => {
          state.opportunities.hackathons = state.opportunities.hackathons.filter(h => h.id !== id);
        });
        renderOpportunitiesView();
        window.showToast?.('Hackathon removed');
      }
    });
  });
}

  window.CodeForge.renderOpportunitiesView = renderOpportunitiesView;
})();
