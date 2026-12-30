/**
 * CodeForge Skill Tree Component
 * 6 Core Categories with 5-Tier Cyclic Progression:
 * Not Started -> Learning -> Practicing -> Comfortable -> Strong
 */

(() => {
  const { store, escapeHtml } = window.CodeForge;

let activeCategoryFilter = 'all';

const TIER_ORDER = ['not_started', 'learning', 'practicing', 'comfortable', 'strong'];

const TIER_LABELS = {
  not_started: 'Not Started',
  learning: 'Learning',
  practicing: 'Practicing',
  comfortable: 'Comfortable',
  strong: 'Strong'
};

function renderSkillsView() {
  const container = document.getElementById('view-skills');
  if (!container) return;

  const state = store.getState();
  const { skills } = state;

  // Compute category mastery stats
  const categoryStats = skills.map(cat => {
    const total = cat.skills.length;
    const tierWeights = { not_started: 0, learning: 1, practicing: 2.5, comfortable: 4, strong: 5 };
    const maxScore = total * 5;
    const currentScore = cat.skills.reduce((sum, s) => sum + (tierWeights[s.status] || 0), 0);
    const pct = maxScore > 0 ? Math.round((currentScore / maxScore) * 100) : 0;
    return {
      category: cat.category,
      icon: cat.icon,
      total,
      pct,
      strongCount: cat.skills.filter(s => s.status === 'strong').length,
      comfortableCount: cat.skills.filter(s => s.status === 'comfortable').length
    };
  });

  const filteredCategories = activeCategoryFilter === 'all' 
    ? skills 
    : skills.filter(c => c.category === activeCategoryFilter);

  container.innerHTML = `
    <!-- Top Overview Header -->
    <div style="background: linear-gradient(135deg, rgba(249, 115, 22, 0.12), rgba(139, 92, 246, 0.08)); border: 1px solid rgba(249, 115, 22, 0.3); border-radius: var(--radius-lg); padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
      <div>
        <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.2rem;">Dynamic Engineering Skill Tree</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">
          Click any skill node to promote its tier (<strong>Not Started &rarr; Learning &rarr; Practicing &rarr; Comfortable &rarr; Strong</strong>).
        </p>
      </div>
      <div style="font-size: 0.8rem; color: var(--text-muted); background: var(--bg-surface-subtle); padding: 0.5rem 0.9rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
        ⚡ Progress updates your Capability Score live
      </div>
    </div>

    <!-- Category Filter Tabs -->
    <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.75rem; margin-bottom: 1.5rem;">
      <button class="btn btn-sm ${activeCategoryFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" data-filter-cat="all">
        All Categories (${skills.reduce((acc, c) => acc + c.skills.length, 0)})
      </button>
      ${skills.map(c => `
        <button class="btn btn-sm ${activeCategoryFilter === c.category ? 'btn-primary' : 'btn-secondary'}" data-filter-cat="${escapeHtml(c.category)}">
          ${escapeHtml(c.category)}
        </button>
      `).join('')}
    </div>

    <!-- Categories List -->
    <div class="skill-tree-categories">
      ${filteredCategories.map(cat => {
        const stats = categoryStats.find(s => s.category === cat.category);
        return `
          <div class="skill-category-block">
            <div class="category-header">
              <div class="category-title-group">
                <div class="category-icon-box">
                  ${getCategoryIconSvg(cat.icon)}
                </div>
                <div>
                  <h3 style="font-size: 1.05rem; font-weight: 700;">${escapeHtml(cat.category)}</h3>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">
                    ${stats.strongCount} Strong &bull; ${stats.comfortableCount} Comfortable &bull; ${cat.skills.length} Total Skills
                  </div>
                </div>
              </div>
              <div style="text-align: right; min-width: 120px;">
                <div style="font-size: 0.85rem; font-weight: 700; color: var(--forge-400);">${stats.pct}% Mastered</div>
                <div class="capability-bar-track" style="margin-top: 0.3rem;">
                  <div class="capability-bar-fill" style="width: ${stats.pct}%"></div>
                </div>
              </div>
            </div>

            <div class="skill-node-grid">
              ${cat.skills.map(skill => `
                <div class="skill-node-card" data-action="promote-skill" data-cat="${escapeHtml(cat.category)}" data-id="${escapeHtml(skill.id)}" title="Click to advance status">
                  <div class="skill-node-header">
                    <span class="skill-name">${escapeHtml(skill.name)}</span>
                    <span class="skill-status-tag status-${escapeHtml(skill.status)}">
                      ${escapeHtml(TIER_LABELS[skill.status] || skill.status)}
                    </span>
                  </div>

                  <div class="skill-tier-dots">
                    ${TIER_ORDER.map((tier, idx) => `
                      <div class="tier-dot ${TIER_ORDER.indexOf(skill.status) >= idx ? 'active' : ''}"></div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  bindSkillsEvents();
}

function getCategoryIconSvg(icon) {
  switch (icon) {
    case 'code':
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;
    case 'cpu':
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>`;
    case 'layers':
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`;
    case 'terminal':
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`;
    case 'tool':
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`;
    default:
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`;
  }
}

function bindSkillsEvents() {
  // Category tabs
  document.querySelectorAll('[data-filter-cat]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      activeCategoryFilter = e.currentTarget.getAttribute('data-filter-cat');
      renderSkillsView();
    });
  });

  // Promote skill node
  document.querySelectorAll('[data-action="promote-skill"]').forEach(node => {
    node.addEventListener('click', (e) => {
      const catName = e.currentTarget.getAttribute('data-cat');
      const skillId = e.currentTarget.getAttribute('data-id');

      store.update(state => {
        const cat = state.skills.find(c => c.category === catName);
        if (cat) {
          const skill = cat.skills.find(s => s.id === skillId);
          if (skill) {
            const currentIdx = TIER_ORDER.indexOf(skill.status);
            const nextIdx = (currentIdx + 1) % TIER_ORDER.length;
            skill.status = TIER_ORDER[nextIdx];
          }
        }
      });

      renderSkillsView();
      window.showToast?.('Skill level updated 🌟');
    });
  });
}

  window.CodeForge.renderSkillsView = renderSkillsView;
})();
