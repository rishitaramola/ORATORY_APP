// ============================================
// ORATOR — Dashboard Page
// ============================================

import { storage } from '../utils/storage.js';
import { ChartRenderer } from '../components/charts.js';

export function renderDashboard(container, router) {
  const profile = storage.getUserProfile();
  const sessions = storage.getSessions();
  const streak = storage.getStreak();
  const recentSessions = sessions.slice(0, 5);

  // Generate mock history if no sessions
  const hasHistory = sessions.length > 0;
  const wpmHistory = hasHistory
    ? sessions.slice(0, 14).reverse().map((s, i) => ({ label: `D${i+1}`, value: s.wpm || 120 }))
    : Array.from({ length: 14 }, (_, i) => ({ label: `D${i+1}`, value: 100 + Math.random() * 60 }));

  const clarityHistory = hasHistory
    ? sessions.slice(0, 14).reverse().map((s, i) => ({ label: `D${i+1}`, value: s.clarity || 70 }))
    : Array.from({ length: 14 }, (_, i) => ({ label: `D${i+1}`, value: 60 + Math.random() * 35 }));

  const avgWPM = Math.round(wpmHistory.reduce((a, d) => a + d.value, 0) / wpmHistory.length);
  const avgClarity = Math.round(clarityHistory.reduce((a, d) => a + d.value, 0) / clarityHistory.length);
  const totalSessions = profile.totalSessions || sessions.length || 12;
  const totalMinutes = profile.totalMinutes || sessions.reduce((a, s) => a + (s.duration || 0), 0) / 60 || 45;

  container.innerHTML = `
    <div class="page-container">
      <!-- Welcome -->
      <div class="dashboard__welcome animate-fade-in-up">
        <div class="dashboard__welcome-title">Welcome back, ${profile.name} 👋</div>
        <div class="dashboard__welcome-sub">Your voice is getting stronger every day. Keep the momentum going.</div>
        ${streak > 0 ? `<div class="dashboard__streak">🔥 ${streak} day streak</div>` : '<div class="dashboard__streak" style="background:var(--info-soft);color:var(--info)">✨ Start your streak today!</div>'}
      </div>

      <!-- Quick Actions -->
      <div class="label mb-4" style="color:var(--text-tertiary)">QUICK START</div>
      <div class="quick-actions stagger-children">
        <div class="glass-card quick-action" id="qa-practice">
          <div class="quick-action__icon" style="background:rgba(124,58,237,0.15)">🎙️</div>
          <span class="quick-action__label">Free Practice</span>
        </div>
        <div class="glass-card quick-action" id="qa-script">
          <div class="quick-action__icon" style="background:rgba(6,182,212,0.15)">📝</div>
          <span class="quick-action__label">Script Practice</span>
        </div>
        <div class="glass-card quick-action" id="qa-room">
          <div class="quick-action__icon" style="background:rgba(236,72,153,0.15)">👥</div>
          <span class="quick-action__label">Join Room</span>
        </div>
        <div class="glass-card quick-action" id="qa-analytics">
          <div class="quick-action__icon" style="background:rgba(16,185,129,0.15)">📊</div>
          <span class="quick-action__label">View Analytics</span>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="grid-4 mb-8 stagger-children" style="margin-top:2rem">
        <div class="glass-card stat-card">
          <div class="stat-card__label">Total Sessions</div>
          <div class="stat-card__value">${totalSessions}</div>
          <div class="stat-card__change positive">↑ Active</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-card__label">Average WPM</div>
          <div class="stat-card__value">${avgWPM}</div>
          <div class="stat-card__change positive">↑ On target</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-card__label">Avg Clarity</div>
          <div class="stat-card__value">${avgClarity}<span style="font-size:var(--text-base);color:var(--text-tertiary)">%</span></div>
          <div class="stat-card__change positive">↑ Improving</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-card__label">Practice Time</div>
          <div class="stat-card__value">${Math.round(totalMinutes)}<span style="font-size:var(--text-base);color:var(--text-tertiary)">m</span></div>
          <div class="stat-card__change positive">↑ Consistent</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid-2 mb-8">
        <div class="glass-card chart-card">
          <div class="chart-card__header">
            <span class="chart-card__title">WPM Trend</span>
            <span class="badge badge-accent">14 Days</span>
          </div>
          <div style="position:relative"><canvas id="wpm-chart"></canvas></div>
        </div>
        <div class="glass-card chart-card">
          <div class="chart-card__header">
            <span class="chart-card__title">Clarity Score</span>
            <span class="badge badge-accent">14 Days</span>
          </div>
          <div style="position:relative"><canvas id="clarity-chart"></canvas></div>
        </div>
      </div>

      <!-- Recent Sessions -->
      <div class="label mb-4" style="color:var(--text-tertiary)">RECENT SESSIONS</div>
      <div class="glass-card" style="padding:0;overflow:hidden">
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="border-bottom:1px solid var(--glass-border)">
              <th style="padding:12px 20px;text-align:left;font-size:var(--text-xs);font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">Date</th>
              <th style="padding:12px 20px;text-align:left;font-size:var(--text-xs);font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">Script</th>
              <th style="padding:12px 20px;text-align:center;font-size:var(--text-xs);font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">WPM</th>
              <th style="padding:12px 20px;text-align:center;font-size:var(--text-xs);font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">Fillers</th>
              <th style="padding:12px 20px;text-align:center;font-size:var(--text-xs);font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">Clarity</th>
              <th style="padding:12px 20px;text-align:center;font-size:var(--text-xs);font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">Score</th>
            </tr>
          </thead>
          <tbody id="sessions-table">
            ${(recentSessions.length > 0 ? recentSessions : generateMockSessions()).map(s => `
              <tr style="border-bottom:1px solid var(--glass-border);transition:background 0.15s" onmouseenter="this.style.background='var(--glass-bg)'" onmouseleave="this.style.background='transparent'">
                <td style="padding:14px 20px;font-size:var(--text-sm)">${new Date(s.date).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</td>
                <td style="padding:14px 20px;font-size:var(--text-sm);font-weight:500">${s.script || 'Free Practice'}</td>
                <td style="padding:14px 20px;text-align:center;font-family:var(--font-mono);font-size:var(--text-sm)">${s.wpm || '-'}</td>
                <td style="padding:14px 20px;text-align:center;font-family:var(--font-mono);font-size:var(--text-sm)">${s.fillers ?? '-'}</td>
                <td style="padding:14px 20px;text-align:center;font-family:var(--font-mono);font-size:var(--text-sm)">${s.clarity ? s.clarity + '%' : '-'}</td>
                <td style="padding:14px 20px;text-align:center">
                  <span class="badge ${(s.score||75) >= 80 ? 'badge-success' : (s.score||75) >= 60 ? 'badge-warning' : 'badge-error'}">${s.score || 75}</span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Achievements Preview -->
      <div class="label mb-4 mt-8" style="color:var(--text-tertiary)">ACHIEVEMENTS</div>
      <div class="grid-4 stagger-children">
        <div class="glass-card" style="padding:20px;text-align:center;opacity:1">
          <div style="font-size:32px;margin-bottom:8px">🎙️</div>
          <div style="font-size:var(--text-sm);font-weight:600">First Words</div>
          <div style="font-size:var(--text-xs);color:var(--success);margin-top:4px">✓ Unlocked</div>
        </div>
        <div class="glass-card" style="padding:20px;text-align:center;opacity:1">
          <div style="font-size:32px;margin-bottom:8px">🔥</div>
          <div style="font-size:var(--text-sm);font-weight:600">Week Warrior</div>
          <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">3/7 days</div>
        </div>
        <div class="glass-card" style="padding:20px;text-align:center;opacity:0.5">
          <div style="font-size:32px;margin-bottom:8px;filter:grayscale(1)">✨</div>
          <div style="font-size:var(--text-sm);font-weight:600">Crystal Clear</div>
          <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Locked</div>
        </div>
        <div class="glass-card" style="padding:20px;text-align:center;opacity:0.5">
          <div style="font-size:32px;margin-bottom:8px;filter:grayscale(1)">🌍</div>
          <div style="font-size:var(--text-sm);font-weight:600">Polyglot</div>
          <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Locked</div>
        </div>
      </div>
    </div>
  `;

  // Render charts after DOM is ready
  setTimeout(() => {
    const wpmCanvas = document.getElementById('wpm-chart');
    const clarityCanvas = document.getElementById('clarity-chart');
    if (wpmCanvas) ChartRenderer.lineChart(wpmCanvas, wpmHistory, { height: 200, color: '#7c3aed', colorEnd: '#06b6d4', maxY: 200 });
    if (clarityCanvas) ChartRenderer.lineChart(clarityCanvas, clarityHistory, { height: 200, color: '#10b981', colorEnd: '#06b6d4', maxY: 100 });
  }, 100);

  // Quick action handlers
  document.getElementById('qa-practice')?.addEventListener('click', () => router.navigate('/practice'));
  document.getElementById('qa-script')?.addEventListener('click', () => router.navigate('/practice'));
  document.getElementById('qa-room')?.addEventListener('click', () => router.navigate('/rooms'));
  document.getElementById('qa-analytics')?.addEventListener('click', () => router.navigate('/analytics'));
}

function generateMockSessions() {
  const scripts = ['Tell Me About Yourself', 'Project Introduction', 'Free Practice', 'Sales Pitch', 'Thesis Defense'];
  return Array.from({ length: 5 }, (_, i) => ({
    date: new Date(Date.now() - i * 86400000).toISOString(),
    script: scripts[i],
    wpm: 110 + Math.round(Math.random() * 50),
    fillers: Math.round(Math.random() * 8),
    clarity: 65 + Math.round(Math.random() * 30),
    score: 60 + Math.round(Math.random() * 35)
  }));
}
