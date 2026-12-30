/**
 * CodeForge Daily & Weekly Reflections Engine
 * Embeds meta-learning and intentional growth tracking
 * to ensure users understand concepts rather than memorizing templates.
 */

(() => {
  const { store, formatLocalDate, offsetLocalDate, escapeHtml, logActivityToday } = window.CodeForge;

let activeReflectionTab = 'daily'; // 'daily' | 'weekly' | 'history'

function getCurrentWeekBounds() {
  const today = new Date();
  const diffToMon = (today.getDay() + 6) % 7;
  const weekStartStr = offsetLocalDate(-diffToMon, today);
  const weekEndStr = offsetLocalDate(6 - diffToMon, today);
  return { weekStartStr, weekEndStr };
}

function renderReflectionsView() {
  const container = document.getElementById('view-reflections');
  if (!container) return;

  const state = store.getState();
  const { reflections } = state;
  const dailyList = reflections?.daily || [];
  const weeklyList = reflections?.weekly || [];

  container.innerHTML = `
    <!-- Header Banner -->
    <div style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(249, 115, 22, 0.08)); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: var(--radius-lg); padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
      <div>
        <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.2rem;">Meta-Learning & Intentional Reflections</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">
          Growth accelerates when you actively deconstruct where you struggled and what you learned.
        </p>
      </div>
      <div style="font-size: 0.8rem; color: var(--text-muted); background: var(--bg-surface-subtle); padding: 0.5rem 0.9rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
        📖 ${dailyList.length} Daily &bull; ${weeklyList.length} Weekly Logs Recorded
      </div>
    </div>

    <!-- Sub Navigation Tabs -->
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
      <button class="btn btn-sm ${activeReflectionTab === 'daily' ? 'btn-primary' : 'btn-secondary'}" id="tabDailyRefBtn">
        ✍️ Today's Daily Reflection (5 Questions)
      </button>
      <button class="btn btn-sm ${activeReflectionTab === 'weekly' ? 'btn-primary' : 'btn-secondary'}" id="tabWeeklyRefBtn">
        📊 Weekly Retrospective Rollup
      </button>
      <button class="btn btn-sm ${activeReflectionTab === 'history' ? 'btn-primary' : 'btn-secondary'}" id="tabHistoryRefBtn">
        🗂️ Reflection Archive (${dailyList.length + weeklyList.length})
      </button>
    </div>

    <!-- Tab View Container -->
    <div id="reflectionTabContent">
      ${activeReflectionTab === 'daily' ? renderDailyForm() : activeReflectionTab === 'weekly' ? renderWeeklyForm() : renderHistoryView(dailyList, weeklyList)}
    </div>
  `;

  bindReflectionsEvents();
}

function renderDailyForm() {
  const todayStr = formatLocalDate(new Date());
  const state = store.getState();
  const existing = (state.reflections?.daily || []).find(r => r.date === todayStr);

  return `
    <div class="card" style="max-width: 800px; margin: 0 auto;">
      <div class="card-header">
        <div>
          <div class="card-title">Daily 5-Question Learning Log</div>
          <div class="card-subtitle">Date: <strong>${todayStr}</strong></div>
        </div>
        ${existing ? '<span class="badge badge-easy">Saved for Today</span>' : ''}
      </div>

      <form id="dailyReflectionForm">
        <div class="reflection-question-card">
          <div class="reflection-q-num">Question 1 of 5</div>
          <div class="reflection-q-text">What specific problems or code components did you solve/build today?</div>
          <textarea class="form-textarea" id="daily_q1" rows="2" placeholder="e.g. Implemented 2-pointer sliding window on LC #3 and connected WebSocket rooms for DevSync..." required>${escapeHtml(existing?.q1_solved || '')}</textarea>
        </div>

        <div class="reflection-question-card">
          <div class="reflection-q-num">Question 2 of 5</div>
          <div class="reflection-q-text">Where did you get stuck, encounter bugs, or struggle the most?</div>
          <textarea class="form-textarea" id="daily_q2" rows="2" placeholder="e.g. Graph edge indexing and off-by-one errors during BFS queue processing..." required>${escapeHtml(existing?.q2_struggled || '')}</textarea>
        </div>

        <div class="reflection-question-card">
          <div class="reflection-q-num">Question 3 of 5</div>
          <div class="reflection-q-text">What new engineering insight, pattern, or syntax technique did you clarify?</div>
          <textarea class="form-textarea" id="daily_q3" rows="2" placeholder="e.g. Learned how to prune duplicate branches early in recursion trees..." required>${escapeHtml(existing?.q3_learned || '')}</textarea>
        </div>

        <div class="reflection-question-card">
          <div class="reflection-q-num">Question 4 of 5</div>
          <div class="reflection-q-text">Did you understand the underlying concepts from first principles vs. memorizing solutions?</div>
          <textarea class="form-textarea" id="daily_q4" rows="2" placeholder="e.g. Yes, reconstructed the mathematical proof for why two-pointer wall shrinking is optimal..." required>${escapeHtml(existing?.q4_deepUnderstanding || '')}</textarea>
        </div>

        <div class="reflection-question-card">
          <div class="reflection-q-num">Question 5 of 5</div>
          <div class="reflection-q-text">What is your #1 priority focus task for tomorrow?</div>
          <textarea class="form-textarea" id="daily_q5" rows="2" placeholder="e.g. Complete DevSync real-time sync milestone & solve 1 Binary Tree Medium..." required>${escapeHtml(existing?.q5_tomorrowPriority || '')}</textarea>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
          <button type="submit" class="btn btn-primary">
            💾 Save Daily Reflection
          </button>
        </div>
      </form>
    </div>
  `;
}

function renderWeeklyForm() {
  const { weekStartStr, weekEndStr } = getCurrentWeekBounds();
  const state = store.getState();
  const existing = (state.reflections?.weekly || []).find(w => w.weekStart === weekStartStr);

  return `
    <div class="card" style="max-width: 800px; margin: 0 auto;">
      <div class="card-header">
        <div>
          <div class="card-title">Weekly Retrospective Rollup</div>
          <div class="card-subtitle">Week: ${weekStartStr} to ${weekEndStr}</div>
        </div>
        ${existing ? '<span class="badge badge-easy">Saved for This Week</span>' : ''}
      </div>

      <form id="weeklyReflectionForm">
        <div class="form-group">
          <label class="form-label">1. What noticeably improved in your coding speed or depth this week?</label>
          <textarea class="form-textarea" id="weekly_improved" rows="3" placeholder="e.g. More confident identifying sliding window patterns; reduced reliance on solution hints..." required>${escapeHtml(existing?.improved || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">2. What topics or engineering domains are still giving you trouble?</label>
          <textarea class="form-textarea" id="weekly_stillHard" rows="3" placeholder="e.g. Dynamic Programming state transitions and SQL complex joins..." required>${escapeHtml(existing?.stillHard || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">3. Weakest Topic that needs revision next week:</label>
          <input type="text" class="form-input" id="weekly_weakest" value="${escapeHtml(existing?.weakestTopic || '')}" placeholder="e.g. Graph BFS/DFS or System Concurrency" required />
        </div>

        <div class="form-group">
          <label class="form-label">4. Project Building Progress & Live Commits summary:</label>
          <textarea class="form-textarea" id="weekly_project" rows="3" placeholder="e.g. Completed milestone 2 for DevSync; deployed demo to staging..." required>${escapeHtml(existing?.projectProgress || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">5. Clear goal & action commitment for next week:</label>
          <textarea class="form-textarea" id="weekly_goal" rows="2" placeholder="e.g. Solve 10 questions (5 Mediums), submit 1 internship application, publish milestone 3..." required>${escapeHtml(existing?.nextWeekGoal || '')}</textarea>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
          <button type="submit" class="btn btn-primary">
            💾 Save Weekly Retrospective
          </button>
        </div>
      </form>
    </div>
  `;
}

function renderHistoryView(dailyList, weeklyList) {
  return `
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 850px; margin: 0 auto;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Chronological Daily Logs (${dailyList.length})</div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${dailyList.length > 0 ? dailyList.map(item => `
            <div style="padding: 1rem 1.25rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span class="badge badge-platform">📅 ${escapeHtml(item.date)}</span>
                <span style="font-size: 0.75rem; color: var(--text-muted);">Verified Reflection</span>
              </div>
              <div style="font-size: 0.85rem; margin-bottom: 0.4rem;">
                <strong>Solved:</strong> ${escapeHtml(item.q1_solved)}
              </div>
              <div style="font-size: 0.85rem; color: var(--forge-400); margin-bottom: 0.4rem;">
                <strong>Struggled:</strong> ${escapeHtml(item.q2_struggled)}
              </div>
              <div style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.4rem;">
                <strong>Key Insight:</strong> ${escapeHtml(item.q3_learned)}
              </div>
              <div style="font-size: 0.82rem; color: var(--success);">
                <strong>Next Priority:</strong> ${escapeHtml(item.q5_tomorrowPriority)}
              </div>
            </div>
          `).join('') : `
            <div style="color: var(--text-muted); text-align: center; padding: 1.5rem 0;">No daily reflections stored yet.</div>
          `}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Weekly Retrospectives Archive (${weeklyList.length})</div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${weeklyList.length > 0 ? weeklyList.map(w => `
            <div style="padding: 1rem 1.25rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span class="badge badge-easy">Week of ${escapeHtml(w.weekStart)}</span>
                <span class="badge badge-medium">Weakest: ${escapeHtml(w.weakestTopic)}</span>
              </div>
              <div style="font-size: 0.85rem; margin-bottom: 0.4rem;">
                <strong>Key Improvements:</strong> ${escapeHtml(w.improved)}
              </div>
              <div style="font-size: 0.85rem; color: var(--forge-400); margin-bottom: 0.4rem;">
                <strong>Areas Still Hard:</strong> ${escapeHtml(w.stillHard)}
              </div>
              <div style="font-size: 0.85rem; color: var(--cyan-400);">
                <strong>Next Week Goal:</strong> ${escapeHtml(w.nextWeekGoal)}
              </div>
            </div>
          `).join('') : `
            <div style="color: var(--text-muted); text-align: center; padding: 1.5rem 0;">No weekly retrospectives logged yet.</div>
          `}
        </div>
      </div>
    </div>
  `;
}

function bindReflectionsEvents() {
  // Tab buttons
  const tabDaily = document.getElementById('tabDailyRefBtn');
  if (tabDaily) {
    tabDaily.addEventListener('click', () => {
      activeReflectionTab = 'daily';
      renderReflectionsView();
    });
  }

  const tabWeekly = document.getElementById('tabWeeklyRefBtn');
  if (tabWeekly) {
    tabWeekly.addEventListener('click', () => {
      activeReflectionTab = 'weekly';
      renderReflectionsView();
    });
  }

  const tabHistory = document.getElementById('tabHistoryRefBtn');
  if (tabHistory) {
    tabHistory.addEventListener('click', () => {
      activeReflectionTab = 'history';
      renderReflectionsView();
    });
  }

  // Daily reflection submit
  const dailyForm = document.getElementById('dailyReflectionForm');
  if (dailyForm) {
    dailyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const todayStr = formatLocalDate(new Date());
      const newEntry = {
        id: 'ref-d-' + Date.now(),
        date: todayStr,
        q1_solved: document.getElementById('daily_q1').value.trim(),
        q2_struggled: document.getElementById('daily_q2').value.trim(),
        q3_learned: document.getElementById('daily_q3').value.trim(),
        q4_deepUnderstanding: document.getElementById('daily_q4').value.trim(),
        q5_tomorrowPriority: document.getElementById('daily_q5').value.trim()
      };

      store.update(state => {
        if (!state.reflections) state.reflections = { daily: [], weekly: [] };
        if (!state.reflections.daily) state.reflections.daily = [];
        // Replace existing for today if present
        state.reflections.daily = state.reflections.daily.filter(r => r.date !== todayStr);
        state.reflections.daily.unshift(newEntry);
      });

      logActivityToday('reflection', 1);
      window.showToast?.('Daily reflection recorded ✨');
      renderReflectionsView();
    });
  }

  // Weekly reflection submit
  const weeklyForm = document.getElementById('weeklyReflectionForm');
  if (weeklyForm) {
    weeklyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { weekStartStr, weekEndStr } = getCurrentWeekBounds();

      const newEntry = {
        id: 'ref-w-' + Date.now(),
        weekStart: weekStartStr,
        weekEnd: weekEndStr,
        improved: document.getElementById('weekly_improved').value.trim(),
        stillHard: document.getElementById('weekly_stillHard').value.trim(),
        weakestTopic: document.getElementById('weekly_weakest').value.trim(),
        projectProgress: document.getElementById('weekly_project').value.trim(),
        nextWeekGoal: document.getElementById('weekly_goal').value.trim()
      };

      store.update(state => {
        if (!state.reflections) state.reflections = { daily: [], weekly: [] };
        if (!state.reflections.weekly) state.reflections.weekly = [];
        state.reflections.weekly = state.reflections.weekly.filter(w => w.weekStart !== weekStartStr);
        state.reflections.weekly.unshift(newEntry);
      });

      window.showToast?.('Weekly retrospective saved 📈');
      activeReflectionTab = 'history';
      renderReflectionsView();
    });
  }
}

  window.CodeForge.renderReflectionsView = renderReflectionsView;
})();
