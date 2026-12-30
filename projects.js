/**
 * CodeForge Projects & Milestone Tracker
 * Guides developers through building impactful real-world software
 * with structured milestone arcs and task checklists.
 */

(() => {
  const { store, escapeHtml, sanitizeUrl, logActivityToday } = window.CodeForge;

  function renderProjectsView() {
  const container = document.getElementById('view-projects');
  if (!container) return;

  const state = store.getState();
  const { projects } = state;

  container.innerHTML = `
    <!-- Top Action Bar -->
    <div style="background: linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(249, 115, 22, 0.08)); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: var(--radius-lg); padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
      <div>
        <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.2rem;">Engineering Project Portfolio</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">
          Structured engineering projects prove your building capability to recruiters far better than raw question counts.
        </p>
      </div>
      <button class="btn btn-primary btn-sm" id="btnCreateNewProject">
        + Start New Project
      </button>
    </div>

    <!-- Projects List -->
    <div id="projectsListContainer">
      ${projects.length > 0 ? projects.map(proj => {
        let totalTasks = 0;
        let doneTasks = 0;
        (proj.milestones || []).forEach(m => {
          (m.tasks || []).forEach(t => {
            totalTasks++;
            if (t.done) doneTasks++;
          });
        });
        const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
        const safeRepoUrl = sanitizeUrl(proj.repoUrl);
        const safeDemoUrl = sanitizeUrl(proj.demoUrl);

        return `
          <div class="project-card" data-project-id="${escapeHtml(proj.id)}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
              <div>
                <div style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.35rem;">
                  <h3 style="font-size: 1.15rem; font-weight: 700;">${escapeHtml(proj.name)}</h3>
                  <span class="badge ${proj.status === 'Completed' ? 'badge-easy' : 'badge-platform'}">${escapeHtml(proj.status)}</span>
                </div>
                <div style="font-size: 0.85rem; color: var(--forge-400); font-weight: 600; margin-bottom: 0.5rem;">
                  Problem: ${escapeHtml(proj.problemStatement)}
                </div>
                <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.4; max-width: 800px; margin-bottom: 0.75rem;">
                  ${escapeHtml(proj.description || '')}
                </p>
              </div>

              <div style="display: flex; gap: 0.5rem;">
                <button class="btn btn-ghost btn-sm" data-action="add-milestone" data-project-id="${escapeHtml(proj.id)}">
                  + Add Milestone
                </button>
                <button class="btn btn-ghost btn-sm" data-action="delete-project" data-project-id="${escapeHtml(proj.id)}" style="color: var(--danger);">
                  Delete
                </button>
              </div>
            </div>

            <!-- Tech Stack & Links -->
            <div class="project-meta-row">
              <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                ${(proj.stack || []).map(s => `<span class="tech-tag-pill">${escapeHtml(s)}</span>`).join('')}
              </div>

              <div style="margin-left: auto; display: flex; gap: 0.6rem;">
                ${safeRepoUrl ? `<a href="${safeRepoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" style="padding: 0.25rem 0.65rem;">📁 GitHub Repo &nearr;</a>` : ''}
                ${safeDemoUrl ? `<a href="${safeDemoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="padding: 0.25rem 0.65rem;">🚀 Live Demo &nearr;</a>` : ''}
              </div>
            </div>

            <!-- Progress Bar -->
            <div style="margin: 1rem 0;">
              <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 0.35rem;">
                <span>Milestone Completion Progress</span>
                <span class="font-mono">${doneTasks}/${totalTasks} Tasks (${pct}%)</span>
              </div>
              <div class="capability-bar-track">
                <div class="capability-bar-fill" style="width: ${pct}%"></div>
              </div>
            </div>

            <!-- Milestones Accordion / Checklist -->
            <div class="milestones-timeline">
              ${(proj.milestones || []).map((m, mIdx) => {
                const mDone = m.tasks.length > 0 && m.tasks.every(t => t.done);
                return `
                  <div class="milestone-block ${mDone ? 'done' : ''}">
                    <div class="milestone-node"></div>
                    <div class="milestone-header">
                      <span>Phase ${m.order || (mIdx + 1)}: <strong>${escapeHtml(m.title)}</strong></span>
                      <button class="btn btn-ghost btn-sm" data-action="add-task" data-project-id="${escapeHtml(proj.id)}" data-milestone-id="${escapeHtml(m.id)}" style="font-size: 0.72rem; padding: 0.15rem 0.45rem;">
                        + Task
                      </button>
                    </div>

                    <div class="milestone-task-list">
                      ${(m.tasks || []).map(task => `
                        <div class="milestone-task-item ${task.done ? 'checked' : ''}" data-action="toggle-task" data-project-id="${escapeHtml(proj.id)}" data-milestone-id="${escapeHtml(m.id)}" data-task-id="${escapeHtml(task.id)}">
                          <input type="checkbox" ${task.done ? 'checked' : ''} style="cursor: pointer; accent-color: var(--forge-500);" />
                          <span>${escapeHtml(task.text)}</span>
                        </div>
                      `).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('') : `
        <div class="card" style="text-align: center; padding: 3rem;">
          <h3>No Projects Created Yet</h3>
          <p style="color: var(--text-muted); margin: 0.5rem 0 1.5rem 0;">
            Start your first full-stack, systems, or algorithm visualizer project to demonstrate real capability.
          </p>
          <button class="btn btn-primary" id="btnEmptyStartProject">+ Start First Project</button>
        </div>
      `}
    </div>
  `;

  bindProjectsEvents();
}

function bindProjectsEvents() {
  // Start New Project buttons
  const btnCreate = document.getElementById('btnCreateNewProject');
  const btnEmpty = document.getElementById('btnEmptyStartProject');
  [btnCreate, btnEmpty].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        window.openModal?.('modal-create-project');
      });
    }
  });

  // Toggle task
  document.querySelectorAll('[data-action="toggle-task"]').forEach(item => {
    item.addEventListener('click', (e) => {
      // Avoid double toggling when clicking the checkbox itself
      if (e.target.tagName !== 'INPUT') {
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (checkbox) checkbox.checked = !checkbox.checked;
      }

      const projId = item.getAttribute('data-project-id');
      const milestoneId = item.getAttribute('data-milestone-id');
      const taskId = item.getAttribute('data-task-id');

      let completedNow = false;
      store.update(state => {
        const p = state.projects.find(proj => proj.id === projId);
        if (p) {
          const m = p.milestones.find(ms => ms.id === milestoneId);
          if (m) {
            const t = m.tasks.find(tk => tk.id === taskId);
            if (t) {
              t.done = !t.done;
              completedNow = t.done;

              let total = 0;
              let done = 0;
              p.milestones.forEach(ms => {
                ms.tasks.forEach(tk => {
                  total++;
                  if (tk.done) done++;
                });
              });
              if (total > 0 && done === total) {
                p.status = 'Completed';
              } else if (p.status === 'Completed' && done < total) {
                p.status = 'In Progress';
              }
            }
          }
        }
      });

      if (completedNow) {
        logActivityToday('project', 25);
      }

      renderProjectsView();
    });
  });

  // Add task to milestone
  document.querySelectorAll('[data-action="add-task"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const projId = e.currentTarget.getAttribute('data-project-id');
      const milestoneId = e.currentTarget.getAttribute('data-milestone-id');
      const text = prompt('Enter new task description:');
      if (text && text.trim()) {
        store.update(state => {
          const p = state.projects.find(proj => proj.id === projId);
          if (p) {
            const m = p.milestones.find(ms => ms.id === milestoneId);
            if (m) {
              m.tasks.push({
                id: 't-' + Date.now(),
                text: text.trim(),
                done: false
              });
            }
          }
        });
        renderProjectsView();
        window.showToast?.('Task added to milestone');
      }
    });
  });

  // Add milestone to project
  document.querySelectorAll('[data-action="add-milestone"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const projId = e.currentTarget.getAttribute('data-project-id');
      const title = prompt('Enter milestone title (e.g. "Phase 3: Database & Caching Layer"):');
      if (title && title.trim()) {
        store.update(state => {
          const p = state.projects.find(proj => proj.id === projId);
          if (p) {
            p.milestones.push({
              id: 'm-' + Date.now(),
              title: title.trim(),
              order: p.milestones.length + 1,
              tasks: []
            });
          }
        });
        renderProjectsView();
        window.showToast?.('New milestone created');
      }
    });
  });

  // Delete project
  document.querySelectorAll('[data-action="delete-project"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const projId = e.currentTarget.getAttribute('data-project-id');
      if (confirm('Delete this project and all its milestones?')) {
        store.update(state => {
          state.projects = state.projects.filter(p => p.id !== projId);
        });
        renderProjectsView();
        window.showToast?.('Project removed');
      }
    });
  });
}

  window.CodeForge.renderProjectsView = renderProjectsView;
})();
