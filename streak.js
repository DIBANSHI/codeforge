/**
 * CodeForge Streak & Anti-Burnout Engine
 * Handles streak tracking, intentional break days, heatmap generation,
 * and compassionate anti-burnout recovery interventions.
 */

(() => {
  const { store, calculateCurrentStreak, formatLocalDate, parseLocalDate, escapeHtml } = window.CodeForge;

  function checkAntiBurnoutStatus(state = store.getState()) {
  const { streak, activityLog = {} } = state;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Find the last recorded active date
  const lastActiveStr = streak?.lastActiveDate;
  const lastActive = parseLocalDate(lastActiveStr);
  if (!lastActive) {
    return { burnoutDetected: false, missedDays: 0 };
  }

  const diffTime = today.getTime() - lastActive.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) {
    return { burnoutDetected: false, missedDays: 0 };
  }

  // Check if any break days cover the gap
  const breakDays = streak?.breakDays || [];
  let unpaidInactiveDays = 0;

  for (let i = 1; i <= diffDays; i++) {
    const d = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate() + i);
    const dateStr = formatLocalDate(d);

    const isBreak = breakDays.some(b => b.date === dateStr);
    const isLogged = activityLog[dateStr] && activityLog[dateStr].count > 0;

    if (!isBreak && !isLogged) {
      unpaidInactiveDays++;
    }
  }

  if (unpaidInactiveDays >= 3) {
    return {
      burnoutDetected: true,
      missedDays: unpaidInactiveDays,
      restartPlan: [
        { day: 1, target: '1 Easy DSA problem or 15 mins concept review', intensity: 'Gentle Warm-up' },
        { day: 2, target: '1 Easy question + 30 mins project whiteboard/tinker', intensity: 'Rebuilding Momentum' },
        { day: 3, target: '1 Medium question + 1 Git commit', intensity: 'Back to Flow' }
      ]
    };
  }

  return { burnoutDetected: false, missedDays: 0 };
}

function logIntentionalBreak(dateStr, type, reason) {
  store.update(state => {
    if (!state.streak.breakDays) state.streak.breakDays = [];
    // remove existing if any
    state.streak.breakDays = state.streak.breakDays.filter(b => b.date !== dateStr);
    state.streak.breakDays.push({
      date: dateStr,
      type: type || 'rest',
      reason: reason || 'Scheduled break'
    });

    if (!state.activityLog[dateStr]) {
      state.activityLog[dateStr] = { count: 0, questions: 0, projectMins: 0, type: type || 'rest', reason };
    } else {
      state.activityLog[dateStr].type = type || 'rest';
      state.activityLog[dateStr].reason = reason;
    }

    state.streak.current = calculateCurrentStreak(state);
  });
}

function logActivityToday(type = 'question', value = 1) {
  const todayStr = formatLocalDate(new Date());
  store.update(state => {
    if (!state.activityLog) state.activityLog = {};
    if (!state.activityLog[todayStr]) {
      state.activityLog[todayStr] = { count: 0, questions: 0, projectMins: 0, type: 'active' };
    }

    if (type === 'question') {
      state.activityLog[todayStr].count += value;
      state.activityLog[todayStr].questions += value;
    } else if (type === 'project') {
      state.activityLog[todayStr].count += 1;
      state.activityLog[todayStr].projectMins += value;
    } else {
      state.activityLog[todayStr].count += value;
    }

    state.activityLog[todayStr].type = 'active';
    state.streak.lastActiveDate = todayStr;
    state.streak.current = calculateCurrentStreak(state);
    state.streak.longest = Math.max(state.streak.longest || 0, state.streak.current);
  });
}

function renderHeatmap(containerElement, state = store.getState()) {
  if (!containerElement) return;

  const { activityLog = {}, streak = {} } = state;
  const breakDays = streak.breakDays || [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const totalWeeks = 30; // 30 weeks view (~7 months)

  const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((totalWeeks - 1) * 7 + today.getDay()));

  let cellsHtml = '';
  const monthLabels = [];
  let lastMonth = -1;

  for (let col = 0; col < totalWeeks; col++) {
    for (let row = 0; row < 7; row++) {
      const cellDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + (col * 7) + row);
      if (cellDate > today) {
        continue;
      }

      const dateStr = formatLocalDate(cellDate);

      if (row === 0 && cellDate.getMonth() !== lastMonth) {
        lastMonth = cellDate.getMonth();
        monthLabels.push({
          col,
          name: cellDate.toLocaleDateString('en-US', { month: 'short' })
        });
      }

      const log = activityLog[dateStr];
      const isBreak = breakDays.find(b => b.date === dateStr);
      let levelClass = 'level-0';
      let tooltipText = `${dateStr}: No activity logged`;

      if (isBreak) {
        levelClass = 'cell-break';
        tooltipText = `${dateStr}: Scheduled Break (${isBreak.type} - ${isBreak.reason || 'Rest'})`;
      } else if (log && log.count > 0) {
        if (log.count >= 4) levelClass = 'level-4';
        else if (log.count === 3) levelClass = 'level-3';
        else if (log.count === 2) levelClass = 'level-2';
        else levelClass = 'level-1';

        tooltipText = `${dateStr}: ${log.count} ${log.count === 1 ? 'contribution' : 'contributions'} (${log.questions || 0} questions, ${log.projectMins || 0}m project work)`;
      }

      cellsHtml += `<div class="heat-cell ${levelClass}" title="${escapeHtml(tooltipText)}" data-date="${dateStr}"></div>`;
    }
  }

  // Align month labels to column positions (each column is 13px + 3px gap = 16px)
  const monthsHtml = monthLabels
    .map(m => `<span style="position: absolute; left: ${m.col * 16}px;">${m.name}</span>`)
    .join('');

  containerElement.innerHTML = `
    <div class="heatmap-scroll-wrapper">
      <div class="heatmap-months-row" style="position: relative; height: 1.1rem; display: block;">${monthsHtml}</div>
      <div class="heatmap-grid-container">
        <div class="heatmap-weekdays">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div class="heatmap-cells-grid">
          ${cellsHtml}
        </div>
      </div>
      <div class="heatmap-footer">
        <span>Active & Paused Days Protect Your Consistency</span>
        <div class="heatmap-legend-scale">
          <span style="font-size: 0.7rem">Less</span>
          <div class="heat-cell level-0"></div>
          <div class="heat-cell level-1"></div>
          <div class="heat-cell level-2"></div>
          <div class="heat-cell level-3"></div>
          <div class="heat-cell level-4"></div>
          <div class="heat-cell cell-break" title="Scheduled Break Day"></div>
          <span style="font-size: 0.7rem">More / Break</span>
        </div>
      </div>
    </div>
  `;
}

  Object.assign(window.CodeForge, {
    checkAntiBurnoutStatus,
    logIntentionalBreak,
    logActivityToday,
    renderHeatmap
  });
})();
