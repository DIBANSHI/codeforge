/**
 * CodeForge Settings & Preferences Component
 * Theme management, Mode configuration, Goal targets,
 * Gemini API Key management, and JSON backup/restore/reset.
 */

(() => {
  const { store, formatLocalDate, escapeHtml } = window.CodeForge;

  function renderSettingsView() {
  const container = document.getElementById('view-settings');
  if (!container) return;

  const state = store.getState();
  const settings = store.getSettings();
  const { user, goals, mode } = state;

  container.innerHTML = `
    <div style="max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
      <!-- Profile & Track Settings -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Developer Profile & Track</div>
            <div class="card-subtitle">Personalize your growth profile and target career timeline</div>
          </div>
        </div>

        <form id="profileSettingsForm">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Developer Name</label>
              <input type="text" class="form-input" id="set_userName" value="${escapeHtml(user.name || '')}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Focus Track</label>
              <select class="form-select" id="set_userTrack">
                <option value="Full Stack Engineering" ${user.track === 'Full Stack Engineering' ? 'selected' : ''}>Full Stack Engineering</option>
                <option value="Backend Systems" ${user.track === 'Backend Systems' ? 'selected' : ''}>Backend Systems</option>
                <option value="Frontend Engineering" ${user.track === 'Frontend Engineering' ? 'selected' : ''}>Frontend Engineering</option>
                <option value="AI & Machine Learning" ${user.track === 'AI & Machine Learning' ? 'selected' : ''}>AI & Machine Learning</option>
                <option value="Data Engineering" ${user.track === 'Data Engineering' ? 'selected' : ''}>Data Engineering</option>
                <option value="Cybersecurity" ${user.track === 'Cybersecurity' ? 'selected' : ''}>Cybersecurity</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Primary Career Goal</label>
              <input type="text" class="form-input" id="set_userGoal" value="${escapeHtml(user.goal || '')}" placeholder="e.g. Software Engineering Internship 2027" required />
            </div>

            <div class="form-group">
              <label class="form-label">Target Internship / Job Period</label>
              <input type="text" class="form-input" id="set_userTarget" value="${escapeHtml(user.targetInternship || '')}" placeholder="e.g. Summer 2027" required />
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; margin-top: 0.5rem;">
            <button type="submit" class="btn btn-primary btn-sm">Save Profile Changes</button>
          </div>
        </form>
      </div>

      <!-- Mode & Goal Configuration -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Focus Mode & Goal Velocity</div>
            <div class="card-subtitle">Adjust your daily intensity to match your current academic/work phase</div>
          </div>
        </div>

        <form id="goalsSettingsForm">
          <div class="form-group">
            <label class="form-label">Current Focus Mode</label>
            <select class="form-select" id="set_activeMode">
              <option value="normal" ${mode === 'normal' ? 'selected' : ''}>Normal Mode (Balanced DSA + Development)</option>
              <option value="low_energy" ${mode === 'low_energy' ? 'selected' : ''}>Low-Energy Mode (Gentle pace, prevents burnout)</option>
              <option value="exam" ${mode === 'exam' ? 'selected' : ''}>Exam Mode (Protects streak, pauses heavy coding)</option>
              <option value="project" ${mode === 'project' ? 'selected' : ''}>Project Sprint (High building focus, low DSA)</option>
            </select>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Daily Minimum Problems</label>
              <input type="number" min="1" max="15" class="form-input" id="set_dailyMin" value="${goals.dailyMin}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Weekly Minimum Target</label>
              <input type="number" min="2" max="60" class="form-input" id="set_weeklyMin" value="${goals.weeklyMin}" required />
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; margin-top: 0.5rem;">
            <button type="submit" class="btn btn-primary btn-sm">Update Goals</button>
          </div>
        </form>
      </div>

      <!-- Appearance & Live AI Configuration -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Theme & Live AI Configuration</div>
            <div class="card-subtitle">Theme choices and Google Gemini API integration</div>
          </div>
        </div>

        <form id="aiAndThemeSettingsForm">
          <div class="form-group">
            <label class="form-label">Color Theme</label>
            <select class="form-select" id="set_theme">
              <option value="dark" ${settings.theme === 'dark' ? 'selected' : ''}>Forge Dark (Sleek Dark Mode with Ember Glow)</option>
              <option value="light" ${settings.theme === 'light' ? 'selected' : ''}>Forge Light (Clean High-Contrast Light Mode)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">
              Google Gemini API Key (Optional for Live Multi-turn AI Mentor)
            </label>
            <input type="password" class="form-input" id="set_geminiKey" value="${escapeHtml(settings.geminiApiKey || '')}" placeholder="AIzaSy..." />
            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.35rem;">
              Your key remains 100% strictly local in your browser localStorage. When omitted, CodeForge uses its built-in telemetry advisor.
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; margin-top: 0.5rem;">
            <button type="submit" class="btn btn-primary btn-sm">Save Preferences</button>
          </div>
        </form>
      </div>

      <!-- Data Backup & Factory Reset -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Data Sovereignty & Backups</div>
            <div class="card-subtitle">Export your complete telemetry as JSON or restore backups</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <button class="btn btn-secondary" id="btnExportJson">
            📥 Export Backup JSON
          </button>
          <label class="btn btn-secondary" style="margin: 0; cursor: pointer;">
            📤 Restore from JSON
            <input type="file" id="importJsonFileInput" accept=".json" style="display: none;" />
          </label>
          <button class="btn btn-danger" id="btnResetAllData" style="margin-left: auto;">
            ⚠️ Reset All Data
          </button>
        </div>
      </div>
    </div>
  `;

  bindSettingsEvents();
}

function bindSettingsEvents() {
  // Profile form
  const profileForm = document.getElementById('profileSettingsForm');
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update(state => {
        state.user.name = document.getElementById('set_userName').value.trim();
        state.user.track = document.getElementById('set_userTrack').value;
        state.user.goal = document.getElementById('set_userGoal').value.trim();
        state.user.targetInternship = document.getElementById('set_userTarget').value.trim();
      });
      window.showToast?.('Profile updated');
    });
  }

  // Goals form
  const goalsForm = document.getElementById('goalsSettingsForm');
  if (goalsForm) {
    goalsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update(state => {
        state.mode = document.getElementById('set_activeMode').value;
        state.goals.dailyMin = parseInt(document.getElementById('set_dailyMin').value, 10) || 2;
        state.goals.weeklyMin = parseInt(document.getElementById('set_weeklyMin').value, 10) || 12;
      });
      window.showToast?.('Goal targets updated');
      window.dispatchEvent(new CustomEvent('mode-changed'));
    });
  }

  // AI & Theme form
  const aiThemeForm = document.getElementById('aiAndThemeSettingsForm');
  if (aiThemeForm) {
    aiThemeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const themeVal = document.getElementById('set_theme').value;
      const keyVal = document.getElementById('set_geminiKey').value.trim();

      store.updateSettings(settings => {
        settings.theme = themeVal;
        settings.geminiApiKey = keyVal;
      });

      document.documentElement.setAttribute('data-theme', themeVal);
      window.showToast?.('Theme & AI preferences saved');
    });
  }

  // Export JSON
  const btnExport = document.getElementById('btnExportJson');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const dataStr = store.exportJson();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codeforge-backup-${formatLocalDate(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.showToast?.('Backup exported successfully 📦');
    });
  }

  // Import JSON
  const importInput = document.getElementById('importJsonFileInput');
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          const success = store.importJson(evt.target.result);
          if (success) {
            window.showToast?.('Data restored successfully ✨');
            setTimeout(() => window.location.reload(), 600);
          } else {
            alert('Invalid JSON backup file format.');
          }
        };
        reader.readAsText(file);
      }
    });
  }

  // Reset all data
  const btnReset = document.getElementById('btnResetAllData');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset all tracked data to initial defaults? This action cannot be undone.')) {
        store.resetAllData();
        window.showToast?.('All data reset to initial demo state');
        setTimeout(() => window.location.reload(), 600);
      }
    });
  }
}

  window.CodeForge.renderSettingsView = renderSettingsView;
})();
