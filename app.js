/**
 * CodeForge Main Application Entrypoint & Router
 * Coordinates view transitions, global modals, toasts, and subscriptions.
 */

(() => {
  const {
    store,
    calculateCurrentStreak,
    formatLocalDate,
    escapeHtml,
    calculateCapabilityScore,
    logIntentionalBreak,
    logActivityToday,
    checkAntiBurnoutStatus,
    renderDashboard,
    renderQuestionsView,
    renderSkillsView,
    renderProjectsView,
    renderOpportunitiesView,
    renderRoadmapView,
    renderReflectionsView,
    renderMentorView,
    renderSettingsView,
    checkAndLaunchOnboarding,
    renderOnboardingModal
  } = window.CodeForge;

// Route Definitions
const ROUTES = {
  '#dashboard': { title: 'Dashboard', subtitle: "Today's plan, continuity heatmap, and capability score", render: renderDashboard },
  '#questions': { title: 'Question Log', subtitle: 'Track and review algorithmic problem-solving across platforms', render: renderQuestionsView },
  '#skills': { title: 'Skill Tree', subtitle: '6 core engineering pillars cycling across 5 mastery tiers', render: renderSkillsView },
  '#projects': { title: 'Projects', subtitle: 'Build and ship real systems with milestone checklists', render: renderProjectsView },
  '#opportunities': { title: 'Opportunities', subtitle: 'Hackathons and internship application pipeline', render: renderOpportunitiesView },
  '#roadmap': { title: 'Career Roadmap', subtitle: '5-phase trajectory from algorithmic foundation to career impact', render: renderRoadmapView },
  '#reflections': { title: 'Reflections', subtitle: 'Daily 5-question learning logs and weekly retrospectives', render: renderReflectionsView },
  '#mentor': { title: 'Forge AI Mentor', subtitle: 'Strict-but-supportive engineering advisor grounded in your data', render: renderMentorView },
  '#settings': { title: 'Settings', subtitle: 'Modes, theme, goal velocity, and data sovereignty', render: renderSettingsView }
};

// Global Toast Notification System
window.showToast = function (message, duration = 3000) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>🔥</span> <span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 250);
  }, duration);
};

// Global Modal Management
window.openModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    if (modalId === 'modal-schedule-break') {
      const dateInput = document.getElementById('sb_date');
      if (dateInput && !dateInput.value) {
        dateInput.value = formatLocalDate(new Date());
      }
    }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
};

window.closeModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
};

// Router Handler
function handleRoute() {
  const rawHash = window.location.hash || '#dashboard';
  const resolvedHash = ROUTES[rawHash] ? rawHash : '#dashboard';
  const route = ROUTES[resolvedHash];

  const titleEl = document.getElementById('pageTitle');
  const subEl = document.getElementById('pageSubtitle');
  if (titleEl) titleEl.textContent = route.title;
  if (subEl) subEl.textContent = route.subtitle;

  document.querySelectorAll('.nav-item').forEach(item => {
    const itemHash = item.getAttribute('href');
    if (itemHash === resolvedHash) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.remove('active');
  });

  const activeSecId = `view-${resolvedHash.replace('#', '')}`;
  const activeSec = document.getElementById(activeSecId);
  if (activeSec) {
    activeSec.classList.add('active');
  }

  route.render();

  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.classList.remove('mobile-open');
}

// Global UI Header Badges Update
function updateHeaderStats() {
  const state = store.getState();
  const cap = calculateCapabilityScore(state);

  const headerStreak = document.getElementById('headerStreakCount');
  if (headerStreak) headerStreak.textContent = `${calculateCurrentStreak(state)}d Streak`;

  const headerUserAvatar = document.getElementById('userAvatarLetter');
  if (headerUserAvatar) headerUserAvatar.textContent = (state.user.name || 'D').charAt(0).toUpperCase();

  const headerUserName = document.getElementById('sidebarUserName');
  if (headerUserName) headerUserName.textContent = state.user.name || 'Developer';

  const headerUserMode = document.getElementById('sidebarUserMode');
  if (headerUserMode) {
    headerUserMode.className = `user-mode-pill mode-${state.mode}`;
    headerUserMode.textContent = `Mode: ${state.mode.toUpperCase()}`;
  }

  const headerModeDot = document.getElementById('headerModeDot');
  if (headerModeDot) {
    headerModeDot.className = `mode-dot mode-${state.mode}`;
  }

  const questionBadge = document.getElementById('navQuestionBadge');
  if (questionBadge) {
    const solved = (state.questions || []).filter(q => q.status === 'Solved').length;
    questionBadge.textContent = solved;
  }
}

// Initialize Modals Markup & Event Handlers
function setupModals() {
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        window.closeModal(modal.id);
      }
    });
  });

  document.querySelectorAll('[data-action="close-modal"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-backdrop');
      if (modal) window.closeModal(modal.id);
    });
  });

  const addQForm = document.getElementById('formAddQuestion');
  if (addQForm) {
    addQForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('aq_title').value.trim();
      const platform = document.getElementById('aq_platform').value;
      const url = document.getElementById('aq_url').value.trim();
      const topic = document.getElementById('aq_topic').value.trim();
      const difficulty = document.getElementById('aq_difficulty').value;
      const status = document.getElementById('aq_status').value;
      const notes = document.getElementById('aq_notes').value.trim();

      const todayStr = formatLocalDate(new Date());
      const newQ = {
        id: 'q-' + Date.now(),
        title,
        platform,
        url,
        topic,
        difficulty,
        status,
        notes,
        addedAt: todayStr,
        completedAt: status === 'Solved' ? todayStr : null
      };

      store.update(state => {
        state.questions.unshift(newQ);
      });

      if (status === 'Solved') {
        logActivityToday('question', 1);
      }

      addQForm.reset();
      window.closeModal('modal-add-question');
      window.showToast('Problem recorded in log 🎯');
      handleRoute();
    });
  }

  const breakForm = document.getElementById('formScheduleBreak');
  if (breakForm) {
    breakForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const dateVal = document.getElementById('sb_date').value;
      const typeVal = document.getElementById('sb_type').value;
      const reasonVal = document.getElementById('sb_reason').value.trim();

      logIntentionalBreak(dateVal, typeVal, reasonVal);
      breakForm.reset();
      const dateInput = document.getElementById('sb_date');
      if (dateInput) dateInput.value = formatLocalDate(new Date());
      window.closeModal('modal-schedule-break');
      window.showToast(`Break day scheduled for ${dateVal} 🛡️ Streak protected`);
      handleRoute();
    });
  }

  const projForm = document.getElementById('formCreateProject');
  if (projForm) {
    projForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cp_name').value.trim();
      const problem = document.getElementById('cp_problem').value.trim();
      const desc = document.getElementById('cp_desc').value.trim();
      const stack = document.getElementById('cp_stack').value.split(',').map(s => s.trim()).filter(Boolean);
      const repo = document.getElementById('cp_repo').value.trim();
      const demo = document.getElementById('cp_demo').value.trim();
      const mTitle = document.getElementById('cp_milestone').value.trim();

      const nowId = Date.now();
      const newProj = {
        id: 'proj-' + nowId,
        name,
        problemStatement: problem,
        description: desc,
        stack: stack.length > 0 ? stack : ['JavaScript', 'React'],
        repoUrl: repo,
        demoUrl: demo,
        startDate: formatLocalDate(new Date()),
        deadline: '',
        status: 'In Progress',
        milestones: [
          {
            id: 'm-' + nowId,
            title: mTitle || 'Phase 1: Architecture & Setup',
            order: 1,
            tasks: [
              { id: 't-' + nowId + '-1', text: 'Initialize repository & define schema', done: false },
              { id: 't-' + nowId + '-2', text: 'Build core UI & layout wireframe', done: false }
            ]
          }
        ]
      };

      store.update(state => {
        state.projects.unshift(newProj);
      });

      projForm.reset();
      window.closeModal('modal-create-project');
      window.showToast('New project created 🚀');
      handleRoute();
    });
  }

  const intForm = document.getElementById('formAddInternship');
  if (intForm) {
    intForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const newInt = {
        id: 'int-' + Date.now(),
        company: document.getElementById('ai_company').value.trim(),
        role: document.getElementById('ai_role').value.trim(),
        location: document.getElementById('ai_location').value.trim(),
        remote: document.getElementById('ai_remote').checked,
        stipend: document.getElementById('ai_stipend').value.trim(),
        deadline: document.getElementById('ai_deadline').value,
        link: document.getElementById('ai_link').value.trim(),
        status: document.getElementById('ai_status').value,
        notes: document.getElementById('ai_notes').value.trim()
      };

      store.update(state => {
        if (!state.opportunities) state.opportunities = { internships: [], hackathons: [] };
        if (!state.opportunities.internships) state.opportunities.internships = [];
        state.opportunities.internships.unshift(newInt);
      });

      intForm.reset();
      window.closeModal('modal-add-internship');
      window.showToast('Internship added to tracking pipeline 💼');
      handleRoute();
    });
  }

  const hackForm = document.getElementById('formAddHackathon');
  if (hackForm) {
    hackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const newHack = {
        id: 'hack-' + Date.now(),
        name: document.getElementById('ah_name').value.trim(),
        organizer: document.getElementById('ah_organizer').value.trim(),
        mode: document.getElementById('ah_mode').value,
        location: document.getElementById('ah_location')?.value.trim() || 'Online',
        regDeadline: document.getElementById('ah_deadline').value,
        eventDate: document.getElementById('ah_eventDate').value,
        teamSize: document.getElementById('ah_teamSize').value.trim() || '1 - 4',
        prize: document.getElementById('ah_prize').value.trim() || 'Prizes + Swag',
        theme: document.getElementById('ah_theme').value.trim(),
        link: document.getElementById('ah_link').value.trim(),
        status: document.getElementById('ah_status').value
      };

      store.update(state => {
        if (!state.opportunities) state.opportunities = { internships: [], hackathons: [] };
        if (!state.opportunities.hackathons) state.opportunities.hackathons = [];
        state.opportunities.hackathons.unshift(newHack);
      });

      hackForm.reset();
      window.closeModal('modal-add-hackathon');
      window.showToast('Hackathon added to competition log 🏆');
      handleRoute();
    });
  }
}

// Edit Question Modal Handler
window.openEditQuestionModal = function (q) {
  const modal = document.getElementById('modal-edit-question');
  if (!modal) return;

  document.getElementById('eq_id').value = q.id;
  document.getElementById('eq_title').value = q.title;
  document.getElementById('eq_platform').value = q.platform;
  document.getElementById('eq_url').value = q.url || '';
  document.getElementById('eq_topic').value = q.topic;
  document.getElementById('eq_difficulty').value = q.difficulty;
  document.getElementById('eq_status').value = q.status;
  document.getElementById('eq_notes').value = q.notes || '';

  window.openModal('modal-edit-question');
};

const editQForm = document.getElementById('formEditQuestion');
if (editQForm) {
  editQForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('eq_id').value;
    const title = document.getElementById('eq_title').value.trim();
    const platform = document.getElementById('eq_platform').value;
    const url = document.getElementById('eq_url').value.trim();
    const topic = document.getElementById('eq_topic').value.trim();
    const difficulty = document.getElementById('eq_difficulty').value;
    const status = document.getElementById('eq_status').value;
    const notes = document.getElementById('eq_notes').value.trim();

    let markedSolvedNow = false;
    store.update(state => {
      const item = state.questions.find(q => q.id === id);
      if (item) {
        item.title = title;
        item.platform = platform;
        item.url = url;
        item.topic = topic;
        item.difficulty = difficulty;
        item.status = status;
        item.notes = notes;
        if (status === 'Solved' && !item.completedAt) {
          item.completedAt = formatLocalDate(new Date());
          markedSolvedNow = true;
        }
      }
    });

    if (markedSolvedNow) {
      logActivityToday('question', 1);
    }

    window.closeModal('modal-edit-question');
    window.showToast('Question updated successfully ✨');
    handleRoute();
  });
}

// Setup Capability Score Breakdown Modal Content
function renderCapabilityBreakdownModal() {
  const container = document.getElementById('capabilityBreakdownBody');
  if (!container) return;

  const state = store.getState();
  const cap = calculateCapabilityScore(state);

  container.innerHTML = `
    <div style="text-align: center; margin-bottom: 1.5rem;">
      <div style="font-size: 2.75rem; font-weight: 800; color: ${cap.tier.color}; line-height: 1;">
        ${cap.total} <span style="font-size: 1.2rem; color: var(--text-muted);">/ 100</span>
      </div>
      <div style="font-size: 1.1rem; font-weight: 700; color: var(--text-primary); margin-top: 0.35rem;">
        ${cap.tier.title}
      </div>
      <div style="font-size: 0.8rem; color: var(--text-muted); max-width: 400px; margin: 0.2rem auto 0.75rem auto;">
        ${cap.tier.desc}
      </div>
      <div class="capability-notice-badge">
        Explicitly a Personal Growth Indicator &bull; Not an objective evaluation
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.1rem;">
      ${Object.values(cap.breakdown).map(item => `
        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600;">
            <span>${item.label} <small style="color: var(--text-muted);">(${item.weight})</small></span>
            <span class="font-mono">${item.score} / ${item.max} pts</span>
          </div>
          <div class="capability-bar-track" style="height: 9px;">
            <div class="capability-bar-fill" style="width: ${(item.score / item.max) * 100}%"></div>
          </div>
        </div>
      `).join('')}
    </div>

    <div style="margin-top: 1.5rem; background: var(--bg-surface-subtle); padding: 1rem; border-radius: var(--radius-md); font-size: 0.82rem; color: var(--text-secondary); line-height: 1.5;">
      💡 <strong>How to increase your score:</strong>
      Advance your skills from <em>Learning</em> to <em>Practicing</em>, ship active project milestones, maintain your streak without unpaid inactivity gaps, and log regular daily reflections.
    </div>
  `;
}

// 3-Day Restart Ramp Modal
function renderRestartPlanModal() {
  const container = document.getElementById('restartPlanBody');
  if (!container) return;

  const state = store.getState();
  const burnout = checkAntiBurnoutStatus(state);

  container.innerHTML = `
    <div style="text-align: center; margin-bottom: 1.5rem;">
      <span style="font-size: 2.5rem;">🌱</span>
      <h3 style="font-size: 1.15rem; font-weight: 700; margin-top: 0.5rem;">3-Day Compassionate Restart Ramp</h3>
      <p style="font-size: 0.85rem; color: var(--text-secondary); max-width: 420px; margin: 0.35rem auto 0 auto;">
        You missed ${burnout.missedDays || 3} days. Don't rush or overload yourself. Follow this gentle ramp to rebuild your flow:
      </p>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <div style="padding: 1rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
        <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.9rem; color: var(--success); margin-bottom: 0.25rem;">
          <span>Day 1: Gentle Warm-up</span>
          <span>15 mins</span>
        </div>
        <p style="font-size: 0.84rem; color: var(--text-secondary);">
          Solve 1 simple Easy DSA problem or review a core CS concept you already know. No pressure.
        </p>
      </div>

      <div style="padding: 1rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
        <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.9rem; color: var(--warning); margin-bottom: 0.25rem;">
          <span>Day 2: Rebuilding Momentum</span>
          <span>45 mins</span>
        </div>
        <p style="font-size: 0.84rem; color: var(--text-secondary);">
          Solve 1 Easy/Medium problem + spend 30 mins tinkering with your active project.
        </p>
      </div>

      <div style="padding: 1rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
        <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.9rem; color: var(--forge-400); margin-bottom: 0.25rem;">
          <span>Day 3: Back in the Flow</span>
          <span>Normal Pace</span>
        </div>
        <p style="font-size: 0.84rem; color: var(--text-secondary);">
          1 Medium problem, 1 meaningful Git commit, and write your daily reflection.
        </p>
      </div>
    </div>
  `;
}

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
  const settings = store.getSettings();
  document.documentElement.setAttribute('data-theme', settings.theme || 'dark');

  setupModals();

  window.addEventListener('hashchange', handleRoute);
  handleRoute();

  updateHeaderStats();

  store.subscribe(() => {
    updateHeaderStats();
    renderCapabilityBreakdownModal();
    renderRestartPlanModal();
  });

  renderCapabilityBreakdownModal();
  renderRestartPlanModal();

  const mobileToggle = document.getElementById('mobileNavToggle');
  const sidebar = document.querySelector('.sidebar');
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(modal => {
        window.closeModal(modal.id);
      });
      if (sidebar) sidebar.classList.remove('mobile-open');
    }
  });

  checkAndLaunchOnboarding();
  const obContainer = document.getElementById('modal-onboarding-wizard');
  if (obContainer) {
    renderOnboardingModal(obContainer);
  }
});
})();