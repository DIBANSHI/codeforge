/**
 * CodeForge Question Log & Weekly Goals Component
 * Manages coding problem tracking, difficulty mix analytics,
 * external link-outs, and anti-rote-memorization prompts.
 */

(() => {
  const { store, escapeHtml, sanitizeUrl, logActivityToday } = window.CodeForge;

let filterPlatform = 'all';
let filterDifficulty = 'all';
let filterStatus = 'all';
let searchQuery = '';

function getFilteredQuestions(questions) {
  return questions.filter(q => {
    if (filterPlatform !== 'all' && q.platform !== filterPlatform) return false;
    if (filterDifficulty !== 'all' && q.difficulty !== filterDifficulty) return false;
    if (filterStatus !== 'all' && q.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const qText = `${q.title} ${q.topic} ${q.notes || ''}`.toLowerCase();
      if (!qText.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });
}

function renderQuestionsRowsHtml(filtered) {
  if (filtered.length === 0) {
    return `
      <tr>
        <td colspan="6" style="padding: 3rem; text-align: center; color: var(--text-muted);">
          No problems match the selected filter. Log a new problem to expand your track!
        </td>
      </tr>
    `;
  }

  return filtered.map(q => {
    const safeUrl = sanitizeUrl(q.url);
    return `
      <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.15s;" onmouseover="this.style.background='var(--bg-surface-subtle)'" onmouseout="this.style.background='transparent'">
        <td style="padding: 1rem 1.25rem;">
          <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.2rem;">
            ${escapeHtml(q.title)}
          </div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(q.topic)}</div>
        </td>
        <td style="padding: 1rem 1rem;">
          <span class="badge badge-platform">${escapeHtml(q.platform)}</span>
        </td>
        <td style="padding: 1rem 1rem;">
          <span class="badge badge-${escapeHtml(q.difficulty.toLowerCase())}">${escapeHtml(q.difficulty)}</span>
        </td>
        <td style="padding: 1rem 1rem;">
          <span class="badge" style="background: ${getStatusBadgeBg(q.status)}; color: ${getStatusBadgeColor(q.status)}">
            ${escapeHtml(q.status)}
          </span>
        </td>
        <td style="padding: 1rem 1rem; max-width: 280px; font-size: 0.8rem; color: var(--text-secondary);">
          ${q.notes ? escapeHtml(q.notes) : '<span style="color: var(--text-muted); font-style: italic;">No notes added</span>'}
        </td>
        <td style="padding: 1rem 1.25rem; text-align: right;">
          <div style="display: inline-flex; gap: 0.4rem;">
            ${safeUrl ? `
              <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" title="Solve on original platform" style="padding: 0.3rem 0.6rem;">
                Solve &nearr;
              </a>
            ` : ''}
            <button class="btn btn-ghost btn-sm btn-icon-only" data-action="edit-question" data-id="${escapeHtml(q.id)}" title="Edit / Update Status">
              ✏️
            </button>
            <button class="btn btn-ghost btn-sm btn-icon-only" data-action="delete-question" data-id="${escapeHtml(q.id)}" title="Delete" style="color: var(--danger);">
              🗑️
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderQuestionsView() {
  const container = document.getElementById('view-questions');
  if (!container) return;

  const state = store.getState();
  const { questions = [], goals = {} } = state;
  const weeklyTarget = Math.max(1, Number(goals.weeklyMin) || 1);
  const dailyTarget = Math.max(1, Number(goals.dailyMin) || 1);

  const filtered = getFilteredQuestions(questions);

  // Calculate difficulty distribution
  const solved = questions.filter(q => q.status === 'Solved');
  const easySolved = solved.filter(q => q.difficulty === 'Easy').length;
  const medSolved = solved.filter(q => q.difficulty === 'Medium').length;
  const hardSolved = solved.filter(q => q.difficulty === 'Hard').length;
  const totalSolved = solved.length;

  const easyPct = totalSolved > 0 ? Math.round((easySolved / totalSolved) * 100) : 0;
  const medPct = totalSolved > 0 ? Math.round((medSolved / totalSolved) * 100) : 0;
  const hardPct = totalSolved > 0 ? Math.round((hardSolved / totalSolved) * 100) : 0;

  container.innerHTML = `
    <!-- Understanding Reinforcement Banner -->
    <div style="background: linear-gradient(135deg, rgba(6, 182, 212, 0.12), rgba(59, 130, 246, 0.08)); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: var(--radius-lg); padding: 1rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem;">
      <div style="display: flex; align-items: center; gap: 0.85rem;">
        <span style="font-size: 1.5rem;">🧠</span>
        <div>
          <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-primary);">CodeForge Core Principle: Deep Understanding Over Memorization</div>
          <div style="font-size: 0.8rem; color: var(--text-secondary);">Ask yourself: <em>"Can I code and explain this solution from scratch without checking editorial solutions?"</em></div>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btnLogNewQuestion">
        + Log New Problem
      </button>
    </div>

    <!-- Weekly Goals & Difficulty Breakdown Card -->
    <div class="dashboard-grid">
      <div class="col-span-6">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--forge-500)" stroke-width="2.2">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
                Weekly Goal Velocity
              </div>
              <div class="card-subtitle">Target: ${weeklyTarget} problems / week (${dailyTarget}/day)</div>
            </div>
            <span class="badge badge-platform">
              ${totalSolved} / ${weeklyTarget} This Week
            </span>
          </div>

          <div style="margin-bottom: 0.75rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 0.35rem;">
              <span>Target Progress</span>
              <span class="font-mono">${Math.min(100, Math.round((totalSolved / weeklyTarget) * 100))}%</span>
            </div>
            <div class="capability-bar-track">
              <div class="capability-bar-fill" style="width: ${Math.min(100, Math.round((totalSolved / weeklyTarget) * 100))}%"></div>
            </div>
          </div>

          <div style="font-size: 0.8rem; color: var(--text-muted);">
            Consistency beats volume. Solving 2 problems deeply per day is far more effective than 10 problems rushed.
          </div>
        </div>
      </div>

      <div class="col-span-6">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--cyan-400)" stroke-width="2.2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M12 6v6l4 2"></path>
                </svg>
                Difficulty Portfolio Mix
              </div>
              <div class="card-subtitle">Optimal target: 30% Easy, 55% Medium, 15% Hard</div>
            </div>
          </div>

          <div class="focus-stacked-bar" style="margin-bottom: 0.75rem;">
            <div class="focus-segment" style="width: ${easyPct}%; background: #10b981;" title="Easy: ${easySolved} (${easyPct}%)"></div>
            <div class="focus-segment" style="width: ${medPct}%; background: #f59e0b;" title="Medium: ${medSolved} (${medPct}%)"></div>
            <div class="focus-segment" style="width: ${hardPct}%; background: #ef4444;" title="Hard: ${hardSolved} (${hardPct}%)"></div>
          </div>

          <div style="display: flex; justify-content: space-between; font-size: 0.8rem;">
            <span style="color: #10b981;">● Easy: <strong>${easySolved}</strong> (${easyPct}%)</span>
            <span style="color: #f59e0b;">● Medium: <strong>${medSolved}</strong> (${medPct}%)</span>
            <span style="color: #ef4444;">● Hard: <strong>${hardSolved}</strong> (${hardPct}%)</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters & Search Toolbar -->
    <div class="card" style="padding: 1rem 1.5rem; margin-bottom: 1.5rem;">
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; justify-content: space-between;">
        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
          <input type="text" id="questionSearchInput" class="form-input" placeholder="Search by title, topic, or notes..." value="${escapeHtml(searchQuery)}" style="width: 260px; padding: 0.45rem 0.8rem; font-size: 0.82rem;" />
          
          <select id="filterPlatformSelect" class="form-select" style="width: auto; padding: 0.45rem 0.8rem; font-size: 0.82rem;">
            <option value="all" ${filterPlatform === 'all' ? 'selected' : ''}>All Platforms</option>
            <option value="LeetCode" ${filterPlatform === 'LeetCode' ? 'selected' : ''}>LeetCode</option>
            <option value="CodeChef" ${filterPlatform === 'CodeChef' ? 'selected' : ''}>CodeChef</option>
            <option value="HackerRank" ${filterPlatform === 'HackerRank' ? 'selected' : ''}>HackerRank</option>
            <option value="Codeforces" ${filterPlatform === 'Codeforces' ? 'selected' : ''}>Codeforces</option>
            <option value="Custom" ${filterPlatform === 'Custom' ? 'selected' : ''}>Custom / Interview</option>
          </select>

          <select id="filterDiffSelect" class="form-select" style="width: auto; padding: 0.45rem 0.8rem; font-size: 0.82rem;">
            <option value="all" ${filterDifficulty === 'all' ? 'selected' : ''}>All Difficulties</option>
            <option value="Easy" ${filterDifficulty === 'Easy' ? 'selected' : ''}>Easy</option>
            <option value="Medium" ${filterDifficulty === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Hard" ${filterDifficulty === 'Hard' ? 'selected' : ''}>Hard</option>
          </select>

          <select id="filterStatusSelect" class="form-select" style="width: auto; padding: 0.45rem 0.8rem; font-size: 0.82rem;">
            <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="Solved" ${filterStatus === 'Solved' ? 'selected' : ''}>Solved</option>
            <option value="Attempted" ${filterStatus === 'Attempted' ? 'selected' : ''}>Attempted</option>
            <option value="Review Later" ${filterStatus === 'Review Later' ? 'selected' : ''}>Review Later</option>
          </select>
        </div>

        <div id="questionsCountLabel" style="font-size: 0.8rem; color: var(--text-muted);">
          Showing <strong>${filtered.length}</strong> of ${questions.length} problems
        </div>
      </div>
    </div>

    <!-- Questions Table / Card List -->
    <div class="card" style="padding: 0; overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem;">
        <thead>
          <tr style="background: var(--bg-surface-elevated); border-bottom: 1px solid var(--border-subtle); color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">
            <th style="padding: 0.85rem 1.25rem;">Problem & Topic</th>
            <th style="padding: 0.85rem 1rem;">Platform</th>
            <th style="padding: 0.85rem 1rem;">Difficulty</th>
            <th style="padding: 0.85rem 1rem;">Status</th>
            <th style="padding: 0.85rem 1rem;">Notes & Concept</th>
            <th style="padding: 0.85rem 1.25rem; text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody id="questionsTableBody">
          ${renderQuestionsRowsHtml(filtered)}
        </tbody>
      </table>
    </div>
  `;

  bindQuestionsEvents();
}

function getStatusBadgeBg(status) {
  switch (status) {
    case 'Solved': return 'rgba(16, 185, 129, 0.15)';
    case 'Attempted': return 'rgba(59, 130, 246, 0.15)';
    case 'Review Later': return 'rgba(245, 158, 11, 0.15)';
    default: return 'var(--bg-surface-subtle)';
  }
}

function getStatusBadgeColor(status) {
  switch (status) {
    case 'Solved': return '#10b981';
    case 'Attempted': return '#60a5fa';
    case 'Review Later': return '#fbbf24';
    default: return 'var(--text-muted)';
  }
}

function bindQuestionRowActions() {
  // Delete question
  document.querySelectorAll('[data-action="delete-question"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      if (confirm('Are you sure you want to remove this problem record?')) {
        store.update(state => {
          state.questions = state.questions.filter(q => q.id !== id);
        });
        renderQuestionsView();
        window.showToast?.('Problem record removed');
      }
    });
  });

  // Edit question modal trigger
  document.querySelectorAll('[data-action="edit-question"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      const question = store.getState().questions.find(q => q.id === id);
      if (question) {
        window.openEditQuestionModal?.(question);
      }
    });
  });
}

function updateQuestionsTableOnly() {
  const { questions = [] } = store.getState();
  const filtered = getFilteredQuestions(questions);
  const tbody = document.getElementById('questionsTableBody');
  const countEl = document.getElementById('questionsCountLabel');
  if (tbody) {
    tbody.innerHTML = renderQuestionsRowsHtml(filtered);
    bindQuestionRowActions();
  }
  if (countEl) {
    countEl.innerHTML = `Showing <strong>${filtered.length}</strong> of ${questions.length} problems`;
  }
}

function bindQuestionsEvents() {
  // Search input — update rows in place so typing keeps focus and cursor position
  const searchInput = document.getElementById('questionSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      updateQuestionsTableOnly();
    });
  }

  // Filters
  const filterPlatformSelect = document.getElementById('filterPlatformSelect');
  if (filterPlatformSelect) {
    filterPlatformSelect.addEventListener('change', (e) => {
      filterPlatform = e.target.value;
      updateQuestionsTableOnly();
    });
  }

  const filterDiffSelect = document.getElementById('filterDiffSelect');
  if (filterDiffSelect) {
    filterDiffSelect.addEventListener('change', (e) => {
      filterDifficulty = e.target.value;
      updateQuestionsTableOnly();
    });
  }

  const filterStatusSelect = document.getElementById('filterStatusSelect');
  if (filterStatusSelect) {
    filterStatusSelect.addEventListener('change', (e) => {
      filterStatus = e.target.value;
      updateQuestionsTableOnly();
    });
  }

  // Open Log New Problem modal
  const btnLogNew = document.getElementById('btnLogNewQuestion');
  if (btnLogNew) {
    btnLogNew.addEventListener('click', () => {
      window.openModal?.('modal-add-question');
    });
  }

  bindQuestionRowActions();
}

  window.CodeForge.renderQuestionsView = renderQuestionsView;
})();
