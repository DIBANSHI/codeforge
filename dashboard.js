/**
 * CodeForge Dashboard View Component
 * Orchestrates Today's Plan, Streak Hero, Capability Gauge, Focus Balance,
 * Heatmap, Active Project progress, and Deadlines.
 */

(() => {
  const {
    store,
    calculateCurrentStreak,
    parseLocalDate,
    escapeHtml,
    sanitizeUrl,
    calculateCapabilityScore,
    checkAntiBurnoutStatus,
    renderHeatmap,
    logActivityToday
  } = window.CodeForge;

  function renderDashboard() {
  const container = document.getElementById('view-dashboard');
  if (!container) return;

  const state = store.getState();
  const { streak = {}, mode, todayPlan = [], projects = [], opportunities = {}, questions = [] } = state;
  const currentStreak = calculateCurrentStreak(state);
  const longestStreak = Math.max(streak.longest || 0, currentStreak);
  const capResult = calculateCapabilityScore(state);
  const burnout = checkAntiBurnoutStatus(state);

  // Focus balance calculation by Mode and Stage
  const focusSplit = getFocusSplit(mode);

  // Active project
  const currentProject = projects.find(p => p.status === 'In Progress') || projects[0];
  let projectPercent = 0;
  if (currentProject) {
    let totalTasks = 0;
    let doneTasks = 0;
    currentProject.milestones.forEach(m => {
      m.tasks.forEach(t => {
        totalTasks++;
        if (t.done) doneTasks++;
      });
    });
    projectPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  }

  // Upcoming deadlines (within next 45 days)
  const upcomingDeadlines = getUpcomingDeadlines(opportunities);

  // Questions stats this week
  const solvedCount = questions.filter(q => q.status === 'Solved').length;
  const attemptedCount = questions.filter(q => q.status === 'Attempted' || q.status === 'Review Later').length;

  container.innerHTML = `
    <!-- Anti-Burnout Intervention Banner (Conditional) -->
    ${burnout.burnoutDetected ? `
      <div class="anti-burnout-banner" id="antiBurnoutBanner">
        <div class="burnout-content">
          <div class="burnout-icon-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/>
            </svg>
          </div>
          <div>
            <div class="burnout-title">You missed ${burnout.missedDays} days — and that's completely okay.</div>
            <div class="burnout-desc">
              Growth isn't a straight line. Rather than rushing to catch up, take this gentle 3-day recovery ramp to rebuild your flow without stress.
            </div>
          </div>
        </div>
        <div class="burnout-actions">
          <button class="btn btn-secondary btn-sm" id="btnSwitchLowEnergy">
            🌱 Switch to Low-Energy Mode
          </button>
          <button class="btn btn-primary btn-sm" id="btnViewRestartPlan">
            View 3-Day Plan
          </button>
        </div>
      </div>
    ` : ''}

    <!-- Top Row: Today's Plan & Streak Hero -->
    <div class="dashboard-grid">
      <!-- Today's Action Plan (Col 7) -->
      <div class="col-span-7">
        <div class="card" style="height: 100%;">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--forge-500)" stroke-width="2.2">
                  <path d="M9 11l3 3L22 4"></path>
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
                </svg>
                Today's Action Plan
              </div>
              <div class="card-subtitle">Complete these focused daily actions to build sustainable momentum</div>
            </div>
            <span class="badge badge-platform">
              ${todayPlan.filter(p => p.completed).length} / ${todayPlan.length} Done
            </span>
          </div>

          <div class="daily-plan-list" id="todayPlanList">
            ${todayPlan.map(item => `
              <div class="plan-item ${item.completed ? 'completed' : ''}" data-plan-id="${item.id}">
                <div class="plan-left">
                  <div class="plan-checkbox" data-action="toggle-plan" data-id="${item.id}">
                    ${item.completed ? `
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    ` : ''}
                  </div>
                  <span class="plan-title">${escapeHtml(item.text)}</span>
                </div>
                <span class="plan-tag">${escapeHtml(item.category)}</span>
              </div>
            `).join('')}
          </div>

          <div style="margin-top: 1.25rem; display: flex; gap: 0.75rem; flex-wrap: wrap;">
            <button class="btn btn-secondary btn-sm" id="btnQuickAddQuestion">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Log Question
            </button>
            <button class="btn btn-secondary btn-sm" id="btnQuickReflection">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
              Daily Reflection
            </button>
            <button class="btn btn-secondary btn-sm" id="btnLogBreakDay">
              🛡️ Schedule Break Day
            </button>
          </div>
        </div>
      </div>

      <!-- Streak & Consistency Hero (Col 5) -->
      <div class="col-span-5">
        <div class="card streak-hero-card" style="height: 100%;">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--forge-500)" stroke-width="2.2">
                  <path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"></path>
                </svg>
                Streak & Momentum
              </div>
              <div class="card-subtitle">Pausing with intentional breaks protects your streak</div>
            </div>
            <span class="user-mode-pill mode-${mode}">
              Mode: ${formatModeLabel(mode)}
            </span>
          </div>

          <div class="streak-stat-display">
            <div class="streak-flame-large">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2c1.5 3 4 5 4 8a4 4 0 01-8 0c0-3 2.5-5 4-8zm0 18a7 7 0 01-7-7c0-2.3 1.2-4.4 3-5.6.5 1.5 1.7 2.6 3.2 2.6 1.8 0 3.3-1.5 3.3-3.3 1.8 1.4 2.5 3.5 2.5 5.3a7 7 0 01-7 7z"/>
              </svg>
            </div>
            <div class="streak-numbers">
              <div class="streak-count-value">
                ${currentStreak} <span class="streak-count-unit">DAYS</span>
              </div>
              <div class="streak-subtext">
                Longest: <strong>${longestStreak} days</strong> &bull; ${streak.breakDays?.length || 0} scheduled freeze days
              </div>
            </div>
          </div>

          <div class="streak-pill-group">
            <div class="streak-mini-badge">
              <span style="color: var(--success);">●</span> ${solvedCount} Solved Total
            </div>
            <div class="streak-mini-badge">
              <span style="color: var(--warning);">●</span> ${attemptedCount} Needs Review
            </div>
            <div class="streak-mini-badge">
              <span style="color: var(--cyan-400);">●</span> ${state.goals.weeklyMin} Weekly Target
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Middle Row: Capability Score & Focus Balance -->
    <div class="dashboard-grid">
      <!-- Capability Score Card (Col 6) -->
      <div class="col-span-6">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--cyan-400)" stroke-width="2.2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                Capability Score
              </div>
              <div class="card-subtitle">Multi-factor composite metric across all 6 core growth pillars</div>
            </div>
            <button class="btn btn-ghost btn-sm" id="btnCapabilityDetails">
              View Breakdown &rarr;
            </button>
          </div>

          <div class="capability-hero">
            <div>
              <div style="font-size: 1.15rem; font-weight: 700; color: ${capResult.tier.color}">
                ${capResult.tier.title}
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted); max-width: 260px;">
                ${capResult.tier.desc}
              </div>
              <div class="capability-notice-badge">
                Personal Metric &bull; Not an objective ranking
              </div>
            </div>

            <div class="capability-score-circle">
              <svg class="capability-circle-svg" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="forgeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#f97316" />
                    <stop offset="100%" stop-color="#06b6d4" />
                  </linearGradient>
                </defs>
                <circle class="capability-circle-bg" cx="50" cy="50" r="42" />
                <circle class="capability-circle-progress" cx="50" cy="50" r="42"
                  stroke-dasharray="264"
                  stroke-dashoffset="${264 - (264 * capResult.total) / 100}" />
              </svg>
              <div class="capability-score-number">${capResult.total}</div>
            </div>
          </div>

          <div class="capability-breakdown-list">
            <div class="capability-bar-item">
              <div class="capability-bar-header">
                <span>Problem Solving & Algorithms</span>
                <span class="font-mono">${capResult.breakdown.problemSolving.score} / ${capResult.breakdown.problemSolving.max}</span>
              </div>
              <div class="capability-bar-track">
                <div class="capability-bar-fill" style="width: ${(capResult.breakdown.problemSolving.score / capResult.breakdown.problemSolving.max) * 100}%"></div>
              </div>
            </div>

            <div class="capability-bar-item">
              <div class="capability-bar-header">
                <span>Development & Projects</span>
                <span class="font-mono">${capResult.breakdown.development.score} / ${capResult.breakdown.development.max}</span>
              </div>
              <div class="capability-bar-track">
                <div class="capability-bar-fill" style="width: ${(capResult.breakdown.development.score / capResult.breakdown.development.max) * 100}%"></div>
              </div>
            </div>

            <div class="capability-bar-item">
              <div class="capability-bar-header">
                <span>Consistency & Reflections</span>
                <span class="font-mono">${capResult.breakdown.consistency.score + capResult.breakdown.reflection.score} / 25</span>
              </div>
              <div class="capability-bar-track">
                <div class="capability-bar-fill" style="width: ${((capResult.breakdown.consistency.score + capResult.breakdown.reflection.score) / 25) * 100}%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Focus Balance Indicator (Col 6) -->
      <div class="col-span-6">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2.2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                Focus Balance Recommendation
              </div>
              <div class="card-subtitle">Recommended effort distribution calibrated for <strong>${formatModeLabel(mode)}</strong></div>
            </div>
            <select class="form-select" id="quickModeSelect" style="width: auto; padding: 0.3rem 0.6rem; font-size: 0.78rem;">
              <option value="normal" ${mode === 'normal' ? 'selected' : ''}>Normal Mode</option>
              <option value="low_energy" ${mode === 'low_energy' ? 'selected' : ''}>Low-Energy Mode</option>
              <option value="exam" ${mode === 'exam' ? 'selected' : ''}>Exam Mode</option>
              <option value="project" ${mode === 'project' ? 'selected' : ''}>Project Week</option>
            </select>
          </div>

          <div class="focus-balance-container">
            <div class="focus-stacked-bar">
              <div class="focus-segment seg-dsa" style="width: ${focusSplit.dsa}%" title="DSA & Algorithms: ${focusSplit.dsa}%"></div>
              <div class="focus-segment seg-dev" style="width: ${focusSplit.dev}%" title="Core Development: ${focusSplit.dev}%"></div>
              <div class="focus-segment seg-project" style="width: ${focusSplit.project}%" title="Projects & Building: ${focusSplit.project}%"></div>
              <div class="focus-segment seg-career" style="width: ${focusSplit.career}%" title="Career & Outreach: ${focusSplit.career}%"></div>
            </div>

            <div class="focus-legend">
              <div class="legend-item">
                <div class="legend-dot seg-dsa"></div>
                <span>DSA & Algorithms: <strong>${focusSplit.dsa}%</strong></span>
              </div>
              <div class="legend-item">
                <div class="legend-dot seg-dev"></div>
                <span>Development: <strong>${focusSplit.dev}%</strong></span>
              </div>
              <div class="legend-item">
                <div class="legend-dot seg-project"></div>
                <span>Project Work: <strong>${focusSplit.project}%</strong></span>
              </div>
              <div class="legend-item">
                <div class="legend-dot seg-career"></div>
                <span>Career & Applications: <strong>${focusSplit.career}%</strong></span>
              </div>
            </div>

            <div style="font-size: 0.78rem; color: var(--text-muted); background: var(--bg-surface-subtle); padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
              💡 <strong>Advisor Tip:</strong> ${getFocusTip(mode)}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Project & Upcoming Deadlines Row -->
    <div class="dashboard-grid">
      <!-- Active Project (Col 7) -->
      <div class="col-span-7">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--forge-500)" stroke-width="2.2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
                Current Featured Project
              </div>
              <div class="card-subtitle">Building real software reinforces deep understanding</div>
            </div>
            <a href="#projects" class="btn btn-ghost btn-sm">All Projects &rarr;</a>
          </div>

          ${currentProject ? (() => {
            const safeRepoUrl = sanitizeUrl(currentProject.repoUrl);
            const safeDemoUrl = sanitizeUrl(currentProject.demoUrl);
            return `
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem;">
                <h3 style="font-size: 1.05rem; font-weight: 700;">${escapeHtml(currentProject.name)}</h3>
                <span class="badge badge-platform">${escapeHtml(currentProject.status)}</span>
              </div>
              <p style="font-size: 0.84rem; color: var(--text-secondary); margin-bottom: 0.8rem;">
                ${escapeHtml(currentProject.problemStatement)}
              </p>

              <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 1rem;">
                ${(currentProject.stack || []).map(s => `<span class="tech-tag-pill">${escapeHtml(s)}</span>`).join('')}
              </div>

              <div style="margin-bottom: 0.8rem;">
                <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 0.35rem;">
                  <span>Milestone Velocity</span>
                  <span class="font-mono">${projectPercent}% Complete</span>
                </div>
                <div class="capability-bar-track">
                  <div class="capability-bar-fill" style="width: ${projectPercent}%"></div>
                </div>
              </div>

              <div style="display: flex; gap: 0.75rem;">
                ${safeRepoUrl ? `<a href="${safeRepoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">📁 View Repo</a>` : ''}
                ${safeDemoUrl ? `<a href="${safeDemoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">🚀 Live Demo</a>` : ''}
              </div>
            </div>
          `;
          })() : `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
              No active project found. Start building one to level up your engineering capability!
            </div>
          `}
        </div>
      </div>

      <!-- Upcoming Deadlines (Col 5) -->
      <div class="col-span-5">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2.2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 14 14"></polyline>
                </svg>
                Upcoming Deadlines
              </div>
              <div class="card-subtitle">Hackathons & Internship application targets</div>
            </div>
            <a href="#opportunities" class="btn btn-ghost btn-sm">View All &rarr;</a>
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${upcomingDeadlines.length > 0 ? upcomingDeadlines.map(item => `
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem 0.9rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
                <div>
                  <div style="font-weight: 600; font-size: 0.88rem;">${escapeHtml(item.title)}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(item.kind)} &bull; ${escapeHtml(item.status)}</div>
                </div>
                <div style="text-align: right;">
                  <span class="badge ${item.daysLeft <= 14 ? 'badge-hard' : 'badge-medium'}">
                    ${item.daysLeft}d left
                  </span>
                </div>
              </div>
            `).join('') : `
              <div style="color: var(--text-muted); font-size: 0.85rem; padding: 1rem 0;">
                No immediate deadlines in the next 45 days. Keep exploring new hackathons and internship openings!
              </div>
            `}
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Row: 365-Day Contribution Heatmap -->
    <div class="card heatmap-card">
      <div class="card-header">
        <div>
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--forge-500)" stroke-width="2.2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            Activity & Continuity Heatmap
          </div>
          <div class="card-subtitle">Tracks your daily problem-solving, project commits, and scheduled break days</div>
        </div>
        <button class="btn btn-secondary btn-sm" id="btnLogActivityQuick">
          + Record Activity
        </button>
      </div>

      <div id="heatmapContainer"></div>
    </div>
  `;

  // Render the Heatmap inside container
  const heatmapEl = document.getElementById('heatmapContainer');
  renderHeatmap(heatmapEl, state);

  // Bind Dashboard Event Listeners
  bindDashboardEvents();
}

function formatModeLabel(mode) {
  switch (mode) {
    case 'low_energy': return 'Low-Energy';
    case 'exam': return 'Exam Focus';
    case 'project': return 'Project Sprint';
    default: return 'Normal';
  }
}

function getFocusSplit(mode) {
  switch (mode) {
    case 'low_energy':
      return { dsa: 30, dev: 30, project: 20, career: 20 };
    case 'exam':
      return { dsa: 20, dev: 15, project: 15, career: 50 };
    case 'project':
      return { dsa: 15, dev: 30, project: 45, career: 10 };
    default:
      return { dsa: 35, dev: 25, project: 25, career: 15 };
  }
}

function getFocusTip(mode) {
  switch (mode) {
    case 'low_energy':
      return 'Keep tasks bite-sized. Solving 1 simple problem or reading 1 article keeps your neural pathways active without draining you.';
    case 'exam':
      return 'Prioritize academic deliverables. Your streak is protected while you focus on core CS exams and theoretical revisions.';
    case 'project':
      return 'DSA time is dialed down intentionally. Focus uninterrupted blocks on finishing and shipping your project features.';
    default:
      return 'Balanced regimen: 1–2 DSA questions daily, paired with steady progress on your active portfolio project.';
  }
}

function getUpcomingDeadlines(opportunities) {
  const list = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (opportunities?.internships) {
    opportunities.internships.forEach(i => {
      const d = parseLocalDate(i.deadline);
      if (d) {
        const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= 45) {
          list.push({
            title: `${i.company} - ${i.role}`,
            kind: 'Internship',
            status: i.status,
            daysLeft: diffDays,
            deadline: i.deadline
          });
        }
      }
    });
  }

  if (opportunities?.hackathons) {
    opportunities.hackathons.forEach(h => {
      const d = parseLocalDate(h.regDeadline);
      if (d) {
        const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= 45) {
          list.push({
            title: h.name,
            kind: 'Hackathon',
            status: h.status,
            daysLeft: diffDays,
            deadline: h.regDeadline
          });
        }
      }
    });
  }

  list.sort((a, b) => a.daysLeft - b.daysLeft);
  return list.slice(0, 5);
}

function bindDashboardEvents() {
  // Toggle Today's Action Plan items
  document.querySelectorAll('[data-action="toggle-plan"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const planId = e.currentTarget.getAttribute('data-id');
      let completedNow = false;
      store.update(state => {
        const item = state.todayPlan.find(p => p.id === planId);
        if (item) {
          item.completed = !item.completed;
          completedNow = item.completed;
        }
      });
      if (completedNow) {
        logActivityToday('plan', 1);
      }
      renderDashboard();
    });
  });

  // Quick mode dropdown change
  const quickMode = document.getElementById('quickModeSelect');
  if (quickMode) {
    quickMode.addEventListener('change', (e) => {
      store.update(state => {
        state.mode = e.target.value;
      });
      renderDashboard();
      window.dispatchEvent(new CustomEvent('mode-changed'));
    });
  }

  // Anti-burnout actions
  const btnSwitchLowEnergy = document.getElementById('btnSwitchLowEnergy');
  if (btnSwitchLowEnergy) {
    btnSwitchLowEnergy.addEventListener('click', () => {
      store.update(state => {
        state.mode = 'low_energy';
      });
      renderDashboard();
      window.showToast?.('Switched to Low-Energy Mode 🌱 Take it easy!');
    });
  }

  const btnViewRestartPlan = document.getElementById('btnViewRestartPlan');
  if (btnViewRestartPlan) {
    btnViewRestartPlan.addEventListener('click', () => {
      window.openModal?.('modal-restart-plan');
    });
  }

  // Open Log Break Day Modal
  const btnLogBreakDay = document.getElementById('btnLogBreakDay');
  if (btnLogBreakDay) {
    btnLogBreakDay.addEventListener('click', () => {
      window.openModal?.('modal-schedule-break');
    });
  }

  // Quick Add Question
  const btnQuickAddQuestion = document.getElementById('btnQuickAddQuestion');
  if (btnQuickAddQuestion) {
    btnQuickAddQuestion.addEventListener('click', () => {
      window.openModal?.('modal-add-question');
    });
  }

  // Quick Reflection
  const btnQuickReflection = document.getElementById('btnQuickReflection');
  if (btnQuickReflection) {
    btnQuickReflection.addEventListener('click', () => {
      window.location.hash = '#reflections';
    });
  }

  // Capability details button
  const btnCapabilityDetails = document.getElementById('btnCapabilityDetails');
  if (btnCapabilityDetails) {
    btnCapabilityDetails.addEventListener('click', () => {
      window.openModal?.('modal-capability-breakdown');
    });
  }

  // Quick log activity
  const btnLogActivityQuick = document.getElementById('btnLogActivityQuick');
  if (btnLogActivityQuick) {
    btnLogActivityQuick.addEventListener('click', () => {
      logActivityToday('question', 1);
      renderDashboard();
      window.showToast?.('Recorded 1 activity point for today 🔥');
    });
  }
}

  window.CodeForge.renderDashboard = renderDashboard;
})();
