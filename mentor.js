/**
 * CodeForge AI Mentor
 * Strict-but-supportive engineering advisor.
 * Grounded strictly in user's real tracked data (skills, streak, questions, projects, deadlines).
 * Dual Engine: Direct Google Gemini API integration (with custom API key) + Grounded Local Reasoning Engine.
 */

(() => {
  const { store, calculateCurrentStreak, escapeHtml, calculateCapabilityScore } = window.CodeForge;

  function renderMentorView() {
  const container = document.getElementById('view-mentor');
  if (!container) return;

  const state = store.getState();
  const settings = store.getSettings();
  const { chatHistory = [] } = state;

  container.innerHTML = `
    <div class="mentor-chat-wrapper">
      <!-- Chat Header -->
      <div class="mentor-chat-header">
        <div class="mentor-identity">
          <div class="mentor-avatar-box">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a4 4 0 0 0-4 4v1H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z"></path>
              <circle cx="9" cy="13" r="1"></circle>
              <circle cx="15" cy="13" r="1"></circle>
              <path d="M10 17h4"></path>
            </svg>
          </div>
          <div>
            <div style="font-weight: 700; font-size: 1rem; display: flex; align-items: center; gap: 0.5rem;">
              Forge AI Mentor
              <span class="badge ${settings.geminiApiKey ? 'badge-easy' : 'badge-platform'}" style="font-size: 0.65rem;">
                ${settings.geminiApiKey ? '⚡ Live Gemini' : '🧠 Data-Grounded Advisor'}
              </span>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">
              Strict, realistic engineering advice grounded in your actual tracked metrics.
            </div>
          </div>
        </div>

        <button class="btn btn-ghost btn-sm" id="btnConfigureMentorKey" style="font-size: 0.78rem;">
          ⚙️ ${settings.geminiApiKey ? 'Key Active' : 'Set Gemini API Key'}
        </button>
      </div>

      <!-- Messages History Container -->
      <div class="mentor-chat-messages" id="mentorMessagesContainer">
        ${chatHistory.map(msg => `
          <div class="chat-bubble ${msg.sender}">
            ${formatMarkdownMessage(msg.message)}
          </div>
        `).join('')}
      </div>

      <!-- Quick Prompt Suggestions -->
      <div class="prompt-chips-tray">
        <span style="font-size: 0.75rem; color: var(--text-muted); white-space: nowrap;">Ask:</span>
        <button class="prompt-chip" data-prompt="What should I do today?">What should I do today?</button>
        <button class="prompt-chip" data-prompt="Am I ready for internships?">Am I ready for internships?</button>
        <button class="prompt-chip" data-prompt="Analyze my weakest skill domain">Analyze my weakest skill domain</button>
        <button class="prompt-chip" data-prompt="Audit my DevSync project progress">Audit my active project</button>
        <button class="prompt-chip" data-prompt="I feel overwhelmed. How should I adjust?">I feel overwhelmed</button>
      </div>

      <!-- Input Bar -->
      <form class="mentor-input-bar" id="mentorChatForm">
        <input type="text" id="mentorMessageInput" class="mentor-input" placeholder="Ask your mentor anything about your progress, DSA, projects, or roadmap..." autocomplete="off" required />
        <button type="submit" class="btn btn-primary" id="btnSendMentorMessage">
          Send &rarr;
        </button>
      </form>
    </div>
  `;

  scrollToBottom();
  bindMentorEvents();
}

function scrollToBottom() {
  const container = document.getElementById('mentorMessagesContainer');
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function formatMarkdownMessage(text) {
  if (!text) return '';
  // Escape raw HTML first, then render bold, italic, inline code, and linebreaks
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

let isMentorPending = false;

async function processMentorQuery(userPrompt) {
  if (isMentorPending) return;
  isMentorPending = true;

  try {
    const state = store.getState();
    const settings = store.getSettings();

    // Add user message to history
    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      message: userPrompt,
      timestamp: new Date().toISOString()
    };

    store.update(s => {
      if (!s.chatHistory) s.chatHistory = [];
      s.chatHistory.push(userMsg);
    });
    renderMentorView();

    const sendBtn = document.getElementById('btnSendMentorMessage');
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Thinking...';
    }

    // Build context payload
    const cap = calculateCapabilityScore(state);
    const activeProj = state.projects.find(p => p.status === 'In Progress') || state.projects[0];
    const weakSkills = [];
    state.skills.forEach(cat => {
      cat.skills.filter(s => s.status === 'learning' || s.status === 'not_started').forEach(s => weakSkills.push(`${s.name} (${cat.category})`));
    });

    const contextData = {
      userName: state.user.name,
      targetTrack: state.user.track,
      careerGoal: state.user.goal,
      currentStreak: calculateCurrentStreak(state),
      longestStreak: Math.max(state.streak?.longest || 0, calculateCurrentStreak(state)),
      breakDaysScheduled: state.streak?.breakDays?.length || 0,
      activeMode: state.mode,
      capabilityScore: `${cap.total}/100 (${cap.tier.title})`,
      solvedQuestionsCount: state.questions.filter(q => q.status === 'Solved').length,
      activeProject: activeProj ? `${activeProj.name} (${activeProj.status})` : 'None',
      weakSkillsSample: weakSkills.slice(0, 5),
      upcomingInternships: (state.opportunities.internships || []).map(i => `${i.company} (${i.role} - ${i.status})`),
      lastDailyReflection: state.reflections?.daily?.[0]?.q2_struggled || 'None recorded'
    };

    let replyText = '';

    // If Gemini API Key exists, call live Gemini API
    if (settings.geminiApiKey) {
      try {
        replyText = await callLiveGeminiApi(settings.geminiApiKey, userPrompt, contextData);
      } catch (err) {
        console.warn('Gemini API call failed, falling back to local engine', err);
        replyText = generateGroundedLocalAdvice(userPrompt, contextData, state, cap);
      }
    } else {
      // Generate intelligent grounded local advice
      replyText = generateGroundedLocalAdvice(userPrompt, contextData, state, cap);
    }

    const mentorMsg = {
      id: 'msg-' + (Date.now() + 1),
      sender: 'mentor',
      message: replyText,
      timestamp: new Date().toISOString()
    };

    store.update(s => {
      s.chatHistory.push(mentorMsg);
    });
    renderMentorView();
  } finally {
    isMentorPending = false;
  }
}

async function callLiveGeminiApi(apiKey, userPrompt, context) {
  const systemPrompt = `You are the CodeForge AI Mentor — a strict, experienced engineering leader and career mentor.
You do NOT offer generic encouragement, empty praise, or vague platitudes.
You ground every answer STRICTLY in the developer's real tracked data:
Context: ${JSON.stringify(context, null, 2)}

Guidelines:
1. Be direct, pragmatic, and actionable.
2. If their consistency or project progress is lagging, call it out constructively.
3. If they ask if they are ready for internships, evaluate their actual capability score, projects, and applied statuses.
4. Recommend concrete 2-3 step action plans.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nUser Question: ${userPrompt}` }]
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "I evaluated your telemetry. Let's get to work.";
}

function generateGroundedLocalAdvice(query, ctx, state, cap) {
  const q = query.toLowerCase();

  if (q.includes('what should i do today') || q.includes('today')) {
    return `Here is your direct action plan for today, calibrated for **${ctx.activeMode.toUpperCase()} mode**:

1. **DSA Target:** Solve 1 Medium question on your weaker areas (e.g. **${ctx.weakSkillsSample[0] || 'Trees/Graphs'}**). Don't look at the solution for at least 25 minutes. If you get stuck, draw the recursion tree or state pointers on paper.
2. **Project Velocity:** Spend 45 minutes on **${ctx.activeProject}**. Commit at least one meaningful PR or feature branch.
3. **Review & Meta-Learning:** Complete your daily 5-question reflection before logging off.

You're at **${ctx.capabilityScore}** with a **${ctx.currentStreak}-day streak**. Keep your focus tight and avoid rabbit holes.`;
  }

  if (q.includes('ready for internships') || q.includes('ready')) {
    const isReady = cap.total >= 70;
    if (isReady) {
      return `**Honest Assessment: Yes, you are in the application readiness zone (${cap.total}/100).**

Here is why:
- **Capability Score:** ${cap.total}/100 (${cap.tier.title}).
- **Project Foundation:** You have real software in progress (${ctx.activeProject}).
- **Consistency:** ${ctx.currentStreak}-day active streak shows dependable habits.

**What you must do immediately:**
1. Polish your GitHub README for ${ctx.activeProject} with architecture diagrams and live demo links.
2. Ensure your resume highlights quantified impact (latency reduced, features built, test coverage).
3. Apply to at least 3-5 roles per week from your Opportunities pipeline.`;
    } else {
      return `**Honest Assessment: Not quite ready for top-tier technical rounds yet (${cap.total}/100).**

Here is what's holding you back:
- **Capability Score:** ${cap.total}/100. Target at least **70+** before heavy application volume.
- **Flagship Project:** Finish the core real-time sync milestones on **${ctx.activeProject}** so you can speak deeply about trade-offs during technical interviews.
- **DSA Weak Spots:** You still have critical skills in \`learning\` or \`not_started\` status (${ctx.weakSkillsSample.slice(0, 3).join(', ')}).

**Recommendation:** Spend 3 weeks in **Project Sprint mode**, advance your flagship repo, then shift into aggressive mock interviews.`;
    }
  }

  if (q.includes('weakest') || q.includes('skills')) {
    const sample = ctx.weakSkillsSample.slice(0, 3);
    const bullets = sample.length > 0
      ? sample.map(s => `- **${s}**`).join('\n')
      : '- **No critical skill gaps flagged — focus on deepening System Design & Hard DSA**';

    return `Looking at your Skill Tree telemetry, your primary growth areas are:

${bullets}

**Why this matters:**
Mastering ${ctx.weakSkillsSample[0] || 'Graph Traversals'} is required to pass Level 2 technical screenings. Don't avoid these topics. Schedule 2 dedicated sessions this week to study the core invariants from first principles.`;
  }

  if (q.includes('project') || q.includes('devsync')) {
    return `**Project Audit for ${ctx.activeProject}:**

- Your project is currently **In Progress**.
- Recruiters care most about: **Architecture decisions, trade-offs made, and live deployment**.
- **Action:** Ensure you implement error boundary handling, write unit tests for the core logic, and add a recorded 2-minute Loom/demo in your repository header.`;
  }

  if (q.includes('overwhelmed') || q.includes('tired') || q.includes('burnout')) {
    return `**Listen to your telemetry:**
Engineering is a multi-decade marathon, not a sprint.

1. **Switch to Low-Energy Mode immediately.** Your daily target drops to 1 easy review or problem.
2. **Schedule an intentional Rest Break day.** This pauses your **${ctx.currentStreak}-day streak** without breaking it.
3. Sleep, step away from screens, and return refreshed. Consistency includes knowing when to recharge.`;
  }

  return `I reviewed your tracked profile (**${ctx.userName}**, ${ctx.targetTrack}, Capability: **${ctx.capabilityScore}**, Streak: **${ctx.currentStreak} days**).

Your strongest lever right now is **completing your active project milestones while maintaining a consistent 1-2 problem daily DSA rhythm**.

What specific technical roadblock or roadmap milestone would you like to drill into?`;
}

function bindMentorEvents() {
  // Form submit
  const form = document.getElementById('mentorChatForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('mentorMessageInput');
      const text = input.value.trim();
      if (text) {
        input.value = '';
        processMentorQuery(text);
      }
    });
  }

  // Prompt chips
  document.querySelectorAll('.prompt-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      const prompt = e.currentTarget.getAttribute('data-prompt');
      processMentorQuery(prompt);
    });
  });

  // Configure key button
  const btnKey = document.getElementById('btnConfigureMentorKey');
  if (btnKey) {
    btnKey.addEventListener('click', () => {
      window.location.hash = '#settings';
    });
  }
}

  Object.assign(window.CodeForge, {
    renderMentorView,
    processMentorQuery
  });
})();
