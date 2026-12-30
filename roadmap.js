/**
 * CodeForge Career Roadmap Component
 * 5 Sequential Evolutionary Phases:
 * Foundation -> Development -> Building -> Competition -> Career
 * Dynamically highlights current active phase based on Capability Score and project velocity.
 */

(() => {
  const { store, escapeHtml, calculateCapabilityScore } = window.CodeForge;

  const ROADMAP_PHASES = [
  {
    id: 'phase-1',
    phaseNumber: 1,
    title: 'Foundation & Algorithmic Basics',
    minScore: 0,
    maxScore: 35,
    summary: 'Master syntax, computational thinking, arrays, hashing, and version control foundations.',
    tasks: [
      { text: 'Understand time and space complexities (Big-O notation)', done: true },
      { text: 'Master recursion, loops, and basic memory flow', done: true },
      { text: 'Solve 25+ Easy DSA problems across Arrays, Strings, and Two Pointers', done: true },
      { text: 'Set up Git and push initial code to GitHub with clean commits', done: true }
    ],
    recommendedFocus: '60% DSA Basics, 30% Language Core, 10% Git'
  },
  {
    id: 'phase-2',
    phaseNumber: 2,
    title: 'Full Stack Development & Data Structures',
    minScore: 35,
    maxScore: 60,
    summary: 'Build REST APIs, master relational databases, and conquer Stacks, Queues, Trees, and Graphs.',
    tasks: [
      { text: 'Master Trees (DFS/BFS traversals, BST validation)', done: true },
      { text: 'Build first full-stack CRUD application with database integration', done: true },
      { text: 'Solve 40+ Medium DSA problems without memorizing solutions', done: true },
      { text: 'Learn SQL schema design, foreign keys, and indexing fundamentals', done: false }
    ],
    recommendedFocus: '40% DSA (Trees/Graphs), 40% Full Stack Development, 20% CS Core'
  },
  {
    id: 'phase-3',
    phaseNumber: 3,
    title: 'Building Complex Systems & Advanced Problem Solving',
    minScore: 60,
    maxScore: 78,
    summary: 'Develop production-grade portfolio projects with real-time sockets/queues and tackle DP & Graph algorithms.',
    tasks: [
      { text: 'Build a flagship project with real-time architecture, auth, and automated testing', done: false },
      { text: 'Deploy project to production with live domain, demo video, and architecture diagram in README', done: false },
      { text: 'Comfortable with Dynamic Programming patterns (Memoization & Tabulation)', done: false },
      { text: 'Understand Low-Level Design (LLD) and Object-Oriented Design Patterns', done: false }
    ],
    recommendedFocus: '45% Flagship Project Building, 35% Advanced DSA, 20% System Architecture'
  },
  {
    id: 'phase-4',
    phaseNumber: 4,
    title: 'Competition, Team Collaboration & Open Source',
    minScore: 78,
    maxScore: 88,
    summary: 'Participate in hackathons, contribute to open-source repositories, and timed contest simulations.',
    tasks: [
      { text: 'Participate in at least 2 competitive hackathons with a multidisciplinary team', done: false },
      { text: 'Make a meaningful merged pull request to an active open-source project', done: false },
      { text: 'Participate in weekly LeetCode / Codeforces virtual contests under time pressure', done: false },
      { text: 'Practice explaining code and trade-offs out loud while solving problems', done: false }
    ],
    recommendedFocus: '35% Hackathons & Contests, 35% System Design, 30% Open Source'
  },
  {
    id: 'phase-5',
    phaseNumber: 5,
    title: 'Career Placement & High-Impact Engineering',
    minScore: 88,
    maxScore: 100,
    summary: 'Resume ATS tailoring, behavioral STAR stories, system design interviews, and job pipeline execution.',
    tasks: [
      { text: 'Tailor high-impact single-page resume with quantified project metrics', done: false },
      { text: 'Conduct 5+ live peer mock technical and behavioral interviews', done: false },
      { text: 'Submit 30+ targeted internship/job applications with custom referrals', done: false },
      { text: 'Master negotiation and offer evaluation framework', done: false }
    ],
    recommendedFocus: '50% Targeted Applications & Outreach, 30% Mock Interviews, 20% Revisions'
  }
];

function renderRoadmapView() {
  const container = document.getElementById('view-roadmap');
  if (!container) return;

  const state = store.getState();
  const completedMap = state.roadmapCompletedTasks || {};
  const capResult = calculateCapabilityScore(state);
  const currentScore = capResult.total;

  // Determine current active phase
  let currentPhaseIndex = 0;
  ROADMAP_PHASES.forEach((phase, idx) => {
    if (currentScore >= phase.minScore) {
      currentPhaseIndex = idx;
    }
  });

  container.innerHTML = `
    <!-- Top Action Banner -->
    <div style="background: linear-gradient(135deg, rgba(6, 182, 212, 0.12), rgba(249, 115, 22, 0.08)); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: var(--radius-lg); padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
      <div>
        <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.2rem;">Holistic Career Progression Roadmap</h2>
        <p style="font-size: 0.85rem; color: var(--text-secondary);">
          Your roadmap position is automatically calibrated from your Capability Score (${currentScore}/100) and verified milestones.
        </p>
      </div>
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <span class="badge badge-platform" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">
          Current Stage: <strong>Phase ${currentPhaseIndex + 1}</strong>
        </span>
      </div>
    </div>

    <!-- 5 Phases Timeline -->
    <div class="roadmap-phases-container">
      ${ROADMAP_PHASES.map((phase, idx) => {
        const isActive = idx === currentPhaseIndex;
        const isPassed = idx < currentPhaseIndex;

        return `
          <div class="roadmap-phase-card ${isActive ? 'active-phase' : ''}">
            ${isActive ? `
              <div class="phase-active-beacon">
                <div class="beacon-pulse"></div>
                CURRENT FOCUS STAGE
              </div>
            ` : ''}

            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.6rem;">
              <span class="badge ${isPassed ? 'badge-easy' : isActive ? 'badge-medium' : 'badge-platform'}" style="font-size: 0.78rem;">
                ${isPassed ? '✓ Completed' : isActive ? '⚡ In Progress' : '🔒 Upcoming'}
              </span>
              <h3 style="font-size: 1.15rem; font-weight: 700;">
                Phase ${phase.phaseNumber}: ${phase.title}
              </h3>
            </div>

            <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 1rem; max-width: 800px;">
              ${phase.summary}
            </p>

            <div style="margin-bottom: 1rem;">
              <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.5rem;">
                Key Milestones & Competencies
              </div>
              <div style="display: flex; flex-direction: column; gap: 0.45rem;">
                ${phase.tasks.map((task, taskIdx) => {
                  const taskKey = `${phase.id}-${taskIdx}`;
                  const isDone = Object.prototype.hasOwnProperty.call(completedMap, taskKey)
                    ? Boolean(completedMap[taskKey])
                    : Boolean(task.done);
                  return `
                  <button type="button" data-action="toggle-roadmap-task" data-task-key="${taskKey}" data-default-done="${task.done ? 'true' : 'false'}" style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.84rem; color: var(--text-secondary); background: transparent; border: none; padding: 0.2rem 0; cursor: pointer; text-align: left;">
                    <span style="color: ${isDone ? 'var(--success)' : 'var(--text-muted)'}; font-weight: 700;">
                      ${isDone ? '✓' : '○'}
                    </span>
                    <span style="${isDone ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">${escapeHtml(task.text)}</span>
                  </button>
                `;
                }).join('')}
              </div>
            </div>

            <div style="font-size: 0.8rem; color: var(--text-muted); background: var(--bg-surface-subtle); padding: 0.6rem 0.9rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: inline-block;">
              🎯 <strong>Optimal Allocation:</strong> ${phase.recommendedFocus}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  bindRoadmapEvents();
}

function bindRoadmapEvents() {
  document.querySelectorAll('[data-action="toggle-roadmap-task"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const taskKey = e.currentTarget.getAttribute('data-task-key');
      const defaultDone = e.currentTarget.getAttribute('data-default-done') === 'true';

      store.update(state => {
        if (!state.roadmapCompletedTasks) state.roadmapCompletedTasks = {};
        const current = Object.prototype.hasOwnProperty.call(state.roadmapCompletedTasks, taskKey)
          ? Boolean(state.roadmapCompletedTasks[taskKey])
          : defaultDone;
        state.roadmapCompletedTasks[taskKey] = !current;
      });

      renderRoadmapView();
      window.showToast?.('Roadmap milestone updated');
    });
  });
}

  Object.assign(window.CodeForge, {
    ROADMAP_PHASES,
    renderRoadmapView
  });
})();
