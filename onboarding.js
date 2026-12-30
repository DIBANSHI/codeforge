/**
 * CodeForge First-Time Onboarding Wizard
 * Seeds baseline skill trees, roadmap phase, and goals from user self-assessment.
 */

(() => {
  const { store } = window.CodeForge;

  function checkAndLaunchOnboarding() {
  const state = store.getState();
  if (state.user && state.user.onboardingComplete === false) {
    window.openModal?.('modal-onboarding-wizard');
  }
}

function renderOnboardingModal(container) {
  if (!container) return;

  container.innerHTML = `
    <div class="modal-container" style="max-width: 620px;">
      <div class="modal-header" style="background: linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(6, 182, 212, 0.1));">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div class="brand-flame-icon">🔥</div>
          <div>
            <div class="modal-title">Welcome to CodeForge</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">Calibrate your personalized coding-growth engine</div>
          </div>
        </div>
      </div>

      <form id="onboardingWizardForm">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">What is your name / handle?</label>
            <input type="text" class="form-input" id="ob_name" placeholder="e.g. Alex" required />
          </div>

          <div class="form-group">
            <label class="form-label">Primary Career Track Focus</label>
            <select class="form-select" id="ob_track" required>
              <option value="Full Stack Engineering">Full Stack Engineering (React, Node, DBs)</option>
              <option value="Backend Systems">Backend Systems (Distributed systems, APIs, Concurrency)</option>
              <option value="Frontend Engineering">Frontend & UI Systems</option>
              <option value="AI & Machine Learning">AI & Machine Learning</option>
              <option value="Data Engineering">Data Engineering & Pipelines</option>
              <option value="Cybersecurity">Cybersecurity & Cloud Security</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Current DSA & Problem Solving Level</label>
            <select class="form-select" id="ob_dsaLevel" required>
              <option value="beginner">Beginner (Starting syntax, loops, basic arrays)</option>
              <option value="intermediate" selected>Intermediate (Familiar with Two Pointers, Stacks, Trees)</option>
              <option value="advanced">Advanced (Comfortable with Graphs, Dynamic Programming)</option>
            </select>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Available Hours / Day</label>
              <input type="number" class="form-input" id="ob_hours" min="1" max="12" value="3" required />
            </div>
            <div class="form-group">
              <label class="form-label">Available Days / Week</label>
              <input type="number" class="form-input" id="ob_days" min="1" max="7" value="6" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Target Internship / Job Hiring Target</label>
            <input type="text" class="form-input" id="ob_target" placeholder="e.g. Summer 2027" value="Summer 2027" required />
          </div>
        </div>

        <div class="modal-footer">
          <button type="submit" class="btn btn-primary" style="width: 100%;">
            🚀 Initialize My Growth Forge
          </button>
        </div>
      </form>
    </div>
  `;

  const form = document.getElementById('onboardingWizardForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('ob_name').value.trim();
      const track = document.getElementById('ob_track').value;
      const dsaLevel = document.getElementById('ob_dsaLevel').value;
      const hours = parseInt(document.getElementById('ob_hours').value, 10) || 3;
      const days = parseInt(document.getElementById('ob_days').value, 10) || 6;
      const target = document.getElementById('ob_target').value.trim();

      store.update(state => {
        state.user.name = name;
        state.user.track = track;
        state.user.hoursPerDay = hours;
        state.user.daysPerWeek = days;
        state.user.targetInternship = target;
        state.user.onboardingComplete = true;

        // Auto-seed baseline skill tree according to DSA level
        if (dsaLevel === 'beginner') {
          state.goals.dailyMin = 1;
          state.goals.weeklyMin = 7;
        } else if (dsaLevel === 'advanced') {
          state.goals.dailyMin = 3;
          state.goals.weeklyMin = 18;
        }
      });

      window.closeModal?.('modal-onboarding-wizard');
      window.showToast?.(`Welcome aboard, ${name}! Forge initialized 🔥`);
      window.location.reload();
    });
  }
}

  Object.assign(window.CodeForge, {
    checkAndLaunchOnboarding,
    renderOnboardingModal
  });
})();
