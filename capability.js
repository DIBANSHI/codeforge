/**
 * Capability Score Calculator & Metrics Engine
 * A multi-dimensional weighted composite reflecting practical engineering growth:
 * - Problem Solving & DSA (25%)
 * - Development & Projects (25%)
 * - Consistency & Streak Health (15%)
 * - CS Core & Developer Tools (15%)
 * - Career Readiness & Opportunities (10%)
 * - Reflection & Learning Depth (10%)
 */

(() => {
  const { store, calculateCurrentStreak } = window.CodeForge;

  function calculateCapabilityScore(state = store.getState()) {
  const { questions = [], skills = [], projects = [], streak = {}, reflections = {}, opportunities = {} } = state;

  // 1. Problem Solving & DSA (25 pts max)
  let dsaScore = 0;
  const solvedQuestions = questions.filter(q => q.status === 'Solved');
  const easyCount = solvedQuestions.filter(q => q.difficulty === 'Easy').length;
  const medCount = solvedQuestions.filter(q => q.difficulty === 'Medium').length;
  const hardCount = solvedQuestions.filter(q => q.difficulty === 'Hard').length;
  
  // Quality-weighted problem solving score
  const qPoints = Math.min(18, (easyCount * 1.5) + (medCount * 3.5) + (hardCount * 6.0));
  
  // DSA skill tree mastery
  const dsaCategory = skills.find(c => c.category.includes('Algorithms') || c.category.includes('DSA'));
  let dsaMastery = 0;
  if (dsaCategory && dsaCategory.skills.length > 0) {
    const tierWeights = { not_started: 0, learning: 1, practicing: 2.5, comfortable: 4, strong: 5 };
    const maxPossible = dsaCategory.skills.length * 5;
    const current = dsaCategory.skills.reduce((acc, s) => acc + (tierWeights[s.status] || 0), 0);
    dsaMastery = (current / maxPossible) * 7;
  }
  dsaScore = Math.min(25, Math.round(qPoints + dsaMastery));

  // 2. Development & Projects (25 pts max)
  let devScore = 0;
  const devCategory = skills.find(c => c.category.includes('Development'));
  let devSkillsPoints = 0;
  if (devCategory && devCategory.skills.length > 0) {
    const tierWeights = { not_started: 0, learning: 1, practicing: 2.5, comfortable: 4, strong: 5 };
    const maxPossible = devCategory.skills.length * 5;
    const current = devCategory.skills.reduce((acc, s) => acc + (tierWeights[s.status] || 0), 0);
    devSkillsPoints = (current / maxPossible) * 10;
  }

  // Projects milestone completion
  let projectPoints = 0;
  if (projects && projects.length > 0) {
    let totalTasks = 0;
    let completedTasks = 0;
    projects.forEach(p => {
      p.milestones.forEach(m => {
        m.tasks.forEach(t => {
          totalTasks++;
          if (t.done) completedTasks++;
        });
      });
    });
    const completionRatio = totalTasks > 0 ? (completedTasks / totalTasks) : 0;
    projectPoints = Math.min(15, (projects.length * 4) + (completionRatio * 11));
  }
  devScore = Math.min(25, Math.round(devSkillsPoints + projectPoints));

  // 3. Consistency & Streak Health (15 pts max)
  let consistencyScore = 0;
  const currentStreak = calculateCurrentStreak(state);
  const longestStreak = Math.max(streak?.longest || 0, currentStreak);
  const streakPoints = Math.min(10, (currentStreak * 0.4) + (longestStreak * 0.2));
  const breakDaysBonus = Math.min(5, (streak?.breakDays?.length || 0) * 1.5); // reward intentional rest
  consistencyScore = Math.min(15, Math.round(streakPoints + breakDaysBonus));

  // 4. CS Core & Developer Tools (15 pts max)
  let csAndToolsScore = 0;
  const csCat = skills.find(c => c.category.includes('Computer Science'));
  const toolsCat = skills.find(c => c.category.includes('Tools'));
  let combinedSkillScore = 0;
  [csCat, toolsCat].forEach(cat => {
    if (cat && cat.skills.length > 0) {
      const tierWeights = { not_started: 0, learning: 1, practicing: 2.5, comfortable: 4, strong: 5 };
      const maxPossible = cat.skills.length * 5;
      const current = cat.skills.reduce((acc, s) => acc + (tierWeights[s.status] || 0), 0);
      combinedSkillScore += (current / maxPossible) * 7.5;
    }
  });
  csAndToolsScore = Math.min(15, Math.round(combinedSkillScore));

  // 5. Career Readiness & Opportunities (10 pts max)
  let careerScore = 0;
  const careerCat = skills.find(c => c.category.includes('Career'));
  let careerSkillPoints = 0;
  if (careerCat && careerCat.skills.length > 0) {
    const tierWeights = { not_started: 0, learning: 1, practicing: 2.5, comfortable: 4, strong: 5 };
    const maxPossible = careerCat.skills.length * 5;
    const current = careerCat.skills.reduce((acc, s) => acc + (tierWeights[s.status] || 0), 0);
    careerSkillPoints = (current / maxPossible) * 5;
  }
  const appliedCount = (opportunities?.internships || []).filter(i => ['Applied', 'Assessment', 'Interview', 'Offer'].includes(i.status)).length;
  const hackathonCount = (opportunities?.hackathons || []).filter(h => ['Registered', 'Submitted', 'Won'].includes(h.status)).length;
  const oppPoints = Math.min(5, (appliedCount * 1.2) + (hackathonCount * 1.5));
  careerScore = Math.min(10, Math.round(careerSkillPoints + oppPoints));

  // 6. Reflection & Review Diligence (10 pts max)
  let reflectionScore = 0;
  const dailyReflections = reflections?.daily?.length || 0;
  const weeklyReflections = reflections?.weekly?.length || 0;
  reflectionScore = Math.min(10, Math.round((dailyReflections * 1.0) + (weeklyReflections * 3.0)));

  const total = Math.min(100, Math.max(10, dsaScore + devScore + consistencyScore + csAndToolsScore + careerScore + reflectionScore));

  return {
    total,
    breakdown: {
      problemSolving: { score: dsaScore, max: 25, label: 'Problem Solving & DSA', weight: '25%' },
      development: { score: devScore, max: 25, label: 'Development & Projects', weight: '25%' },
      consistency: { score: consistencyScore, max: 15, label: 'Consistency & Streak Health', weight: '15%' },
      csAndTools: { score: csAndToolsScore, max: 15, label: 'CS Core & Dev Tools', weight: '15%' },
      careerReadiness: { score: careerScore, max: 10, label: 'Career Readiness', weight: '10%' },
      reflection: { score: reflectionScore, max: 10, label: 'Reflections & Meta-Learning', weight: '10%' }
    },
    tier: getCapabilityTier(total)
  };
}

function getCapabilityTier(score) {
  if (score >= 85) return { title: 'Master Craftsman', color: '#f97316', desc: 'Ready for top-tier competitive engineering roles' };
  if (score >= 70) return { title: 'Skilled Artisan', color: '#3b82f6', desc: 'Strong foundation across problem-solving and building' };
  if (score >= 50) return { title: 'Apprentice Builder', color: '#10b981', desc: 'Solid momentum with consistent progress' };
  return { title: 'Forge Novice', color: '#94a3b8', desc: 'Establishing habits and core engineering foundations' };
}

  window.CodeForge = window.CodeForge || {};
  window.CodeForge.calculateCapabilityScore = calculateCapabilityScore;
})();
