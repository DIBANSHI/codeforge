/**
 * CodeForge Reactive Store & Persistence Engine
 * Manages all local state, schema defaults, seed data, and listeners.
 */

(() => {
  window.CodeForge = window.CodeForge || {};

  const STORAGE_KEY = 'codeforge_state_v1';
  const SETTINGS_KEY = 'codeforge_settings_v1';

  /**
   * Formats a Date object as local YYYY-MM-DD without UTC timezone drift.
   */
  function formatLocalDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns a local YYYY-MM-DD string shifted by `daysOffset` from `baseDate`.
 */
function offsetLocalDate(daysOffset = 0, baseDate = new Date()) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + daysOffset);
  return formatLocalDate(d);
}

/**
 * Parses a YYYY-MM-DD string into a local midnight Date instance.
 */
function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

/**
 * Escapes HTML special characters for safe template interpolation.
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates external URLs, permitting only http/https protocols.
 */
function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

// Initial Seed Data for first-time or demo experience
const INITIAL_SKILLS_DATA = [
  {
    category: 'Programming Fundamentals',
    icon: 'code',
    skills: [
      { id: 'pf-1', name: 'Variables & Data Types', status: 'strong' },
      { id: 'pf-2', name: 'Loops & Conditionals', status: 'strong' },
      { id: 'pf-3', name: 'Functions & Scope', status: 'comfortable' },
      { id: 'pf-4', name: 'Recursion & Call Stack', status: 'practicing' },
      { id: 'pf-5', name: 'Object-Oriented Design', status: 'comfortable' },
      { id: 'pf-6', name: 'Memory & Pointers', status: 'learning' },
      { id: 'pf-7', name: 'Debugging Techniques', status: 'practicing' }
    ]
  },
  {
    category: 'Data Structures & Algorithms',
    icon: 'cpu',
    skills: [
      { id: 'dsa-1', name: 'Arrays & Two Pointers', status: 'comfortable' },
      { id: 'dsa-2', name: 'Strings & Hashing', status: 'comfortable' },
      { id: 'dsa-3', name: 'Linked Lists', status: 'practicing' },
      { id: 'dsa-4', name: 'Stacks & Queues', status: 'comfortable' },
      { id: 'dsa-5', name: 'Binary Trees & BSTs', status: 'practicing' },
      { id: 'dsa-6', name: 'Graph Algorithms (BFS/DFS)', status: 'learning' },
      { id: 'dsa-7', name: 'Heaps & Priority Queues', status: 'learning' },
      { id: 'dsa-8', name: 'Dynamic Programming', status: 'learning' },
      { id: 'dsa-9', name: 'Greedy Algorithms', status: 'practicing' },
      { id: 'dsa-10', name: 'Backtracking', status: 'not_started' }
    ]
  },
  {
    category: 'Development & Engineering',
    icon: 'layers',
    skills: [
      { id: 'dev-1', name: 'HTML5 & Semantic Web', status: 'strong' },
      { id: 'dev-2', name: 'Modern CSS & Flex/Grid', status: 'strong' },
      { id: 'dev-3', name: 'JavaScript ES6+', status: 'comfortable' },
      { id: 'dev-4', name: 'React & Component Architecture', status: 'comfortable' },
      { id: 'dev-5', name: 'Node.js & Express APIs', status: 'practicing' },
      { id: 'dev-6', name: 'Relational Databases (PostgreSQL)', status: 'practicing' },
      { id: 'dev-7', name: 'Authentication & Security', status: 'learning' },
      { id: 'dev-8', name: 'RESTful API Design', status: 'comfortable' },
      { id: 'dev-9', name: 'System Architecture & Modularity', status: 'learning' }
    ]
  },
  {
    category: 'Computer Science Core',
    icon: 'terminal',
    skills: [
      { id: 'cs-1', name: 'Operating Systems & Concurrency', status: 'practicing' },
      { id: 'cs-2', name: 'DBMS & Normalization / Indexing', status: 'practicing' },
      { id: 'cs-3', name: 'Computer Networks & TCP/HTTP', status: 'learning' },
      { id: 'cs-4', name: 'Low-Level Design (LLD)', status: 'learning' },
      { id: 'cs-5', name: 'System Design Basics', status: 'not_started' }
    ]
  },
  {
    category: 'Developer Tools & Workflows',
    icon: 'tool',
    skills: [
      { id: 'tool-1', name: 'Git Version Control', status: 'comfortable' },
      { id: 'tool-2', name: 'GitHub & Pull Request Flow', status: 'comfortable' },
      { id: 'tool-3', name: 'Linux Command Line / Bash', status: 'practicing' },
      { id: 'tool-4', name: 'VS Code & Productivity Tools', status: 'strong' },
      { id: 'tool-5', name: 'Unit Testing & Quality Assurance', status: 'learning' },
      { id: 'tool-6', name: 'Chrome DevTools & Profiling', status: 'practicing' }
    ]
  },
  {
    category: 'Career & Professional Readiness',
    icon: 'briefcase',
    skills: [
      { id: 'car-1', name: 'Technical Resume & ATS Optimization', status: 'comfortable' },
      { id: 'car-2', name: 'LinkedIn & Personal Brand', status: 'practicing' },
      { id: 'car-3', name: 'Portfolio & Project Demos', status: 'comfortable' },
      { id: 'car-4', name: 'Behavioral Interviews (STAR Method)', status: 'learning' },
      { id: 'car-5', name: 'Technical Communication & Explaining Code', status: 'practicing' }
    ]
  }
];

const INITIAL_QUESTIONS = [
  {
    id: 'q-101',
    title: 'Two Sum',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/two-sum/',
    topic: 'Arrays & Hashing',
    difficulty: 'Easy',
    status: 'Solved',
    addedAt: offsetLocalDate(-6),
    completedAt: offsetLocalDate(-6),
    notes: 'Used hash map for O(n) one-pass lookup. Solid understanding.'
  },
  {
    id: 'q-102',
    title: 'Best Time to Buy and Sell Stock',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    topic: 'Arrays & Sliding Window',
    difficulty: 'Easy',
    status: 'Solved',
    addedAt: offsetLocalDate(-5),
    completedAt: offsetLocalDate(-5),
    notes: 'Single pass tracking minimum price so far.'
  },
  {
    id: 'q-103',
    title: 'Longest Substring Without Repeating Characters',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    topic: 'Strings & Sliding Window',
    difficulty: 'Medium',
    status: 'Solved',
    addedAt: offsetLocalDate(-4),
    completedAt: offsetLocalDate(-3),
    notes: 'Sliding window with map of char to last seen index.'
  },
  {
    id: 'q-104',
    title: 'Container With Most Water',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/container-with-most-water/',
    topic: 'Two Pointers',
    difficulty: 'Medium',
    status: 'Solved',
    addedAt: offsetLocalDate(-2),
    completedAt: offsetLocalDate(-2),
    notes: 'Two pointers converging from ends, move pointer of shorter wall.'
  },
  {
    id: 'q-105',
    title: 'Number of Islands',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/number-of-islands/',
    topic: 'Graph / BFS / DFS',
    difficulty: 'Medium',
    status: 'Review Later',
    addedAt: offsetLocalDate(-1),
    completedAt: null,
    notes: 'Implemented DFS, need to review boundary checks and BFS queue approach.'
  },
  {
    id: 'q-106',
    title: 'Valid Parentheses',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/valid-parentheses/',
    topic: 'Stacks',
    difficulty: 'Easy',
    status: 'Solved',
    addedAt: offsetLocalDate(0),
    completedAt: offsetLocalDate(0),
    notes: 'Clean stack matching solution.'
  }
];

const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    name: 'DevSync - Real-Time Collaborative Canvas',
    problemStatement: 'Remote developer teams struggle to visually whiteboard and sketch architecture diagrams in real-time with zero latency.',
    description: 'A responsive visual canvas app with WebSockets, optimistic UI updates, undo/redo tree, and SVG export.',
    stack: ['React', 'TypeScript', 'Node.js', 'Socket.io', 'TailwindCSS'],
    repoUrl: 'https://github.com/developer/devsync',
    demoUrl: 'https://devsync-demo.vercel.app',
    startDate: '2026-08-20',
    deadline: '2026-10-05',
    status: 'In Progress',
    milestones: [
      {
        id: 'm-1',
        title: 'Architecture & Canvas Engine',
        order: 1,
        tasks: [
          { id: 't-1', text: 'Define data models for shapes, paths, and cursor sync', done: true },
          { id: 't-2', text: 'Build HTML5 Canvas rendering layer with 60fps loop', done: true },
          { id: 't-3', text: 'Implement pan and zoom coordinate transformations', done: true }
        ]
      },
      {
        id: 'm-2',
        title: 'Real-Time Sync & Collab',
        order: 2,
        tasks: [
          { id: 't-4', text: 'Set up WebSocket server with room partitioning', done: true },
          { id: 't-5', text: 'Add ephemeral cursor broadcast & presence indicators', done: true },
          { id: 't-6', text: 'Resolve simultaneous shape edits with timestamp priority', done: false }
        ]
      },
      {
        id: 'm-3',
        title: 'Export, Polish & Deployment',
        order: 3,
        tasks: [
          { id: 't-7', text: 'Implement SVG and PNG export pipeline', done: false },
          { id: 't-8', text: 'Write integration tests and deploy to Vercel/Render', done: false },
          { id: 't-9', text: 'Record 2-minute demo video and update README with architecture diagrams', done: false }
        ]
      }
    ]
  }
];

const INITIAL_HACKATHONS = [
  {
    id: 'hack-1',
    name: 'Global AI & Cloud Hackathon',
    organizer: 'Devpost / Google Cloud',
    mode: 'Online',
    location: 'Global Virtual',
    regDeadline: offsetLocalDate(14),
    eventDate: offsetLocalDate(19),
    teamSize: '1 - 4 Members',
    prize: '$25,000 in Prizes',
    theme: 'Generative AI & Autonomous Developer Workflows',
    link: 'https://devpost.com',
    status: 'Registered'
  },
  {
    id: 'hack-2',
    name: 'Open Source Buildathon',
    organizer: 'Major League Hacking',
    mode: 'Online',
    location: 'Virtual',
    regDeadline: offsetLocalDate(30),
    eventDate: offsetLocalDate(34),
    teamSize: '2 - 4 Members',
    prize: '$10,000 + Swag',
    theme: 'Developer Tooling & Infrastructure',
    link: 'https://mlh.io',
    status: 'Saved'
  }
];

const INITIAL_INTERNSHIPS = [
  {
    id: 'int-1',
    company: 'Stripe',
    role: 'Software Engineering Intern',
    tech: ['Ruby', 'Go', 'React', 'Distributed Systems'],
    location: 'San Francisco, CA / Remote',
    remote: true,
    stipend: '$55/hr + Housing',
    deadline: offsetLocalDate(10),
    link: 'https://stripe.com/jobs',
    status: 'Applied',
    notes: 'Submitted tailored resume highlighting DevSync real-time project.'
  },
  {
    id: 'int-2',
    company: 'Datadog',
    role: 'Full Stack Engineering Intern',
    tech: ['Python', 'TypeScript', 'PostgreSQL'],
    location: 'New York, NY / Remote',
    remote: true,
    stipend: '$50/hr',
    deadline: offsetLocalDate(24),
    link: 'https://datadoghq.com/careers',
    status: 'Assessment',
    notes: 'Completed HackerRank OA (2/2 passed). Waiting for recruiter screen.'
  },
  {
    id: 'int-3',
    company: 'Cloudflare',
    role: 'Systems & Infrastructure Intern',
    tech: ['Rust', 'Go', 'Networking'],
    location: 'Austin, TX',
    remote: false,
    stipend: '$52/hr',
    deadline: offsetLocalDate(39),
    link: 'https://cloudflare.com/careers',
    status: 'Saved',
    notes: 'Need to review Computer Networks & HTTP caching before applying.'
  }
];

const INITIAL_REFLECTIONS = {
  daily: [
    {
      id: 'ref-d-1',
      date: offsetLocalDate(-1),
      q1_solved: 'Solved Two Pointers problem (Container With Most Water) and debugged DevSync WebSocket disconnection handler.',
      q2_struggled: 'Initial BFS boundary indexing on grid traversal.',
      q3_learned: 'Optimistic UI updates should revert gracefully if server emits an error event.',
      q4_deepUnderstanding: 'Yes, reconstructed two-pointer convergence proof from first principles.',
      q5_tomorrowPriority: 'Solve 1 Medium Tree problem & complete WebSocket milestone task.'
    }
  ],
  weekly: [
    {
      id: 'ref-w-1',
      weekStart: offsetLocalDate(-7),
      weekEnd: offsetLocalDate(-1),
      improved: 'Maintained strong consistency with 6 questions solved and 3 commits to DevSync project.',
      stillHard: 'Graph DFS cycle detection in directed graphs.',
      weakestTopic: 'Graph Algorithms',
      projectProgress: 'Finished Canvas engine milestone; real-time sync is 60% complete.',
      nextWeekGoal: 'Complete DevSync milestone 2 and advance Graph skills to Practicing.'
    }
  ]
};

// Generate realistic 120-day activity map anchored to today with a clean 16-day active streak
function generateInitialActivityMap() {
  const map = {};

  for (let i = 120; i >= 0; i--) {
    const dateStr = offsetLocalDate(-i);

    if (i === 5) {
      map[dateStr] = { count: 0, questions: 0, projectMins: 0, type: 'exam', reason: 'Semester Exam' };
    } else if (i === 12) {
      map[dateStr] = { count: 0, questions: 0, projectMins: 0, type: 'rest', reason: 'Scheduled Sunday Recovery' };
    } else if (i <= 17) {
      const q = (i % 3) + 1;
      map[dateStr] = { count: q + 1, questions: q, projectMins: 45, type: 'active' };
    } else if (i === 18) {
      // Intentional gap before the 16-day active streak
      continue;
    } else if ((i % 7 !== 0) && (i % 5 !== 0)) {
      const q = (i % 2) + 1;
      map[dateStr] = { count: q, questions: q, projectMins: 30, type: 'active' };
    }
  }

  // Today's activity
  map[offsetLocalDate(0)] = { count: 2, questions: 1, projectMins: 35, type: 'active' };

  return map;
}

function createDefaultState() {
  const todayStr = offsetLocalDate(0);
  return {
    user: {
      name: 'Dibanshi',
      track: 'Full Stack Engineering',
      goal: 'Software Engineering Internship 2027',
      hoursPerDay: 3,
      daysPerWeek: 6,
      onboardingComplete: true,
      targetInternship: 'Summer 2027',
      createdAt: offsetLocalDate(-50),
      lastActiveDate: todayStr
    },
    mode: 'normal', // 'normal' | 'low_energy' | 'exam' | 'project'
    goals: {
      dailyMin: 2,
      weeklyMin: 12,
      easyRatio: 30,
      medRatio: 55,
      hardRatio: 15
    },
    streak: {
      current: 16,
      longest: 24,
      lastActiveDate: todayStr,
      breakDays: [
        { date: offsetLocalDate(-5), type: 'exam', reason: 'College Midterms' },
        { date: offsetLocalDate(-12), type: 'rest', reason: 'Intentional Rest' }
      ]
    },
    activityLog: generateInitialActivityMap(),
    skills: INITIAL_SKILLS_DATA,
    questions: INITIAL_QUESTIONS,
    projects: INITIAL_PROJECTS,
    opportunities: {
      hackathons: INITIAL_HACKATHONS,
      internships: INITIAL_INTERNSHIPS
    },
    reflections: INITIAL_REFLECTIONS,
    roadmapCompletedTasks: {},
    todayPlan: [
      { id: 'tp-1', text: 'Solve 1 Medium Tree or Graph question', category: 'DSA', completed: true },
      { id: 'tp-2', text: 'Review 1 Core CS concept (TCP 3-Way Handshake)', category: 'CS', completed: false },
      { id: 'tp-3', text: 'Work 45 mins on DevSync real-time sync milestone', category: 'Project', completed: true },
      { id: 'tp-4', text: 'Submit 1 meaningful Git commit with clean message', category: 'Git', completed: false },
      { id: 'tp-5', text: 'Write daily reflection log (5 questions)', category: 'Review', completed: false }
    ],
    chatHistory: [
      {
        id: 'msg-1',
        sender: 'mentor',
        message: "Welcome to **CodeForge**. I'm your engineering mentor. I don't give fluffy pep talks or generic advice. I look directly at your consistency, question accuracy, project milestones, and career deadlines to tell you exactly what you need to hear.\n\nYou have a **16-day streak** going strong, and your DevSync project is **55% complete**. How can I help sharpen your engineering trajectory today?",
        timestamp: new Date().toISOString()
      }
    ]
  };
}

const DEFAULT_STATE = createDefaultState();

function mergeWithDefaults(parsedState) {
  const defaults = createDefaultState();
  if (!parsedState || typeof parsedState !== 'object') return defaults;
  return {
    ...defaults,
    ...parsedState,
    user: { ...defaults.user, ...(parsedState.user || {}) },
    goals: { ...defaults.goals, ...(parsedState.goals || {}) },
    streak: {
      ...defaults.streak,
      ...(parsedState.streak || {}),
      breakDays: Array.isArray(parsedState.streak?.breakDays) ? parsedState.streak.breakDays : defaults.streak.breakDays
    },
    activityLog: parsedState.activityLog && typeof parsedState.activityLog === 'object' ? parsedState.activityLog : defaults.activityLog,
    skills: Array.isArray(parsedState.skills) ? parsedState.skills : defaults.skills,
    questions: Array.isArray(parsedState.questions) ? parsedState.questions : defaults.questions,
    projects: Array.isArray(parsedState.projects) ? parsedState.projects : defaults.projects,
    opportunities: {
      hackathons: Array.isArray(parsedState.opportunities?.hackathons) ? parsedState.opportunities.hackathons : defaults.opportunities.hackathons,
      internships: Array.isArray(parsedState.opportunities?.internships) ? parsedState.opportunities.internships : defaults.opportunities.internships
    },
    reflections: {
      daily: Array.isArray(parsedState.reflections?.daily) ? parsedState.reflections.daily : defaults.reflections.daily,
      weekly: Array.isArray(parsedState.reflections?.weekly) ? parsedState.reflections.weekly : defaults.reflections.weekly
    },
    roadmapCompletedTasks: parsedState.roadmapCompletedTasks && typeof parsedState.roadmapCompletedTasks === 'object'
      ? parsedState.roadmapCompletedTasks
      : defaults.roadmapCompletedTasks,
    todayPlan: Array.isArray(parsedState.todayPlan) ? parsedState.todayPlan : defaults.todayPlan,
    chatHistory: Array.isArray(parsedState.chatHistory) ? parsedState.chatHistory : defaults.chatHistory
  };
}

const DEFAULT_SETTINGS = {
  theme: 'dark',
  geminiApiKey: '',
  notificationsEnabled: true,
  soundEffects: true
};

class Store {
  constructor() {
    this.listeners = new Set();
    this.state = this.loadState();
    this.settings = this.loadSettings();
  }

  loadState() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return mergeWithDefaults(JSON.parse(data));
      }
    } catch (e) {
      console.warn('Failed to parse stored state, using default', e);
    }
    return createDefaultState();
  }

  loadSettings() {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (data) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
    } catch (e) {
      console.warn('Failed to parse settings', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
      this.notify();
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
  }

  getState() {
    return this.state;
  }

  getSettings() {
    return this.settings;
  }

  update(mutatorFn) {
    mutatorFn(this.state);
    this.save();
  }

  updateSettings(mutatorFn) {
    mutatorFn(this.settings);
    this.save();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      try {
        listener(this.state, this.settings);
      } catch (err) {
        console.error('Listener error in store:', err);
      }
    }
  }

  resetAllData() {
    this.state = createDefaultState();
    this.save();
  }

  exportJson() {
    const backup = {
      state: this.state,
      settings: this.settings,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    return JSON.stringify(backup, null, 2);
  }

  importJson(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object' || (!parsed.state && !parsed.settings)) {
        return false;
      }
      if (parsed.state) {
        this.state = mergeWithDefaults(parsed.state);
      }
      if (parsed.settings) {
        this.settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
      }
      this.save();
      return true;
    } catch (e) {
      console.error('Failed to import JSON', e);
      return false;
    }
  }
}

const store = new Store();

/**
 * Computes the current consecutive active streak (in days) from activityLog,
 * allowing scheduled break days to preserve continuity without inflating count.
 */
function calculateCurrentStreak(state = store.getState()) {
  const activityLog = state?.activityLog || {};
  const breakDays = state?.streak?.breakDays || [];
  const breakSet = new Set(breakDays.map(b => b.date));

  const isActive = (dateStr) => Boolean(activityLog[dateStr] && activityLog[dateStr].count > 0);
  const isBreak = (dateStr) => {
    const log = activityLog[dateStr];
    return breakSet.has(dateStr) || Boolean(log && log.type && log.type !== 'active');
  };

  let offset = 0;
  const todayStr = offsetLocalDate(0);

  // If today has neither logged activity nor a scheduled break yet, anchor on yesterday.
  if (!isActive(todayStr) && !isBreak(todayStr)) {
    offset = -1;
  }

  let streakCount = 0;
  for (let i = 0; i < 3650; i++) {
    const dateStr = offsetLocalDate(offset - i);
    if (isActive(dateStr)) {
      streakCount++;
    } else if (!isBreak(dateStr)) {
      break;
    }
  }

  return streakCount;
}

  Object.assign(window.CodeForge, {
    formatLocalDate,
    offsetLocalDate,
    parseLocalDate,
    escapeHtml,
    sanitizeUrl,
    INITIAL_SKILLS_DATA,
    INITIAL_QUESTIONS,
    INITIAL_PROJECTS,
    INITIAL_HACKATHONS,
    INITIAL_INTERNSHIPS,
    INITIAL_REFLECTIONS,
    createDefaultState,
    DEFAULT_STATE,
    DEFAULT_SETTINGS,
    store,
    calculateCurrentStreak
  });
})();
