// ============================================
// ORATOR — Portfolio Page
// ============================================

import { storage } from '../utils/storage.js';
import { ChartRenderer } from '../components/charts.js';
import { formatDate } from '../utils/helpers.js';

export function renderPortfolio(container) {
  const sessions = storage.getSessions();
  const profile = storage.getUserProfile();

  const certificates = [
    { name: 'English Pronunciation — Level 1', icon: '🥉', level: 'Bronze', date: '2026-04-15', score: 72 },
    { name: 'Presentation Skills — Certified', icon: '🥈', level: 'Silver', date: '2026-04-28', score: 85 },
    { name: 'Clarity Master — Advanced', icon: '🥇', level: 'Gold', date: '2026-05-05', score: 93 },
  ];

  container.innerHTML = `
    <div class="page-container">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px">
        <div>
          <h1 class="heading-2">Professional Portfolio</h1>
          <p class="text-secondary" style="font-size:var(--text-sm);margin-top:4px">Shareable, timestamped records of your speech performance.</p>
        </div>
        <button class="btn btn-primary" onclick="window.print()">📄 Export PDF</button>
      </div>

      <!-- Summary Card -->
      <div class="glass-card p-8 mb-8" style="background:linear-gradient(135deg,rgba(124,58,237,0.08),rgba(6,182,212,0.04));border-color:rgba(124,58,237,0.15)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:24px">
          <div>
            <h2 class="heading-2">${profile.name}'s Progress</h2>
            <p class="text-secondary" style="margin-top:4px">Member since ${formatDate(profile.joinDate || new Date().toISOString())}</p>
          </div>
          <div style="display:flex;gap:32px;text-align:center">
            <div>
              <div style="font-family:var(--font-heading);font-size:var(--text-3xl);font-weight:800;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${sessions.length || 24}</div>
              <div style="font-size:var(--text-xs);color:var(--text-tertiary)">Sessions</div>
            </div>
            <div>
              <div style="font-family:var(--font-heading);font-size:var(--text-3xl);font-weight:800;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${certificates.length}</div>
              <div style="font-size:var(--text-xs);color:var(--text-tertiary)">Certificates</div>
            </div>
            <div>
              <div style="font-family:var(--font-heading);font-size:var(--text-3xl);font-weight:800;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${profile.streak || 5}</div>
              <div style="font-size:var(--text-xs);color:var(--text-tertiary)">Day Streak</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Certificates -->
      <div class="label mb-4" style="color:var(--text-tertiary)">PRONUNCIATION CERTIFICATES</div>
      <div class="grid-3 mb-8 stagger-children">
        ${certificates.map(c => `
          <div class="certificate-card glass-card" style="border-radius:var(--radius-xl)">
            <div class="certificate-card__badge">${c.icon}</div>
            <div class="certificate-card__title">${c.name}</div>
            <div class="certificate-card__level">${c.level} — Score: ${c.score}</div>
            <div style="color:var(--text-tertiary);font-size:var(--text-xs);margin-top:12px">Achieved ${formatDate(c.date)}</div>
            <button class="btn btn-secondary btn-sm" style="margin-top:16px">📋 Share</button>
          </div>
        `).join('')}
      </div>

      <!-- Progress Over Time -->
      <div class="label mb-4" style="color:var(--text-tertiary)">IMPROVEMENT TIMELINE</div>
      <div class="glass-card chart-card mb-8">
        <div class="chart-card__header">
          <span class="chart-card__title">Overall Score Progression</span>
          <span class="badge badge-success">↑ 34% improvement</span>
        </div>
        <div style="position:relative"><canvas id="portfolio-chart"></canvas></div>
      </div>

      <!-- Session History -->
      <div class="label mb-4" style="color:var(--text-tertiary)">SESSION RECORDINGS</div>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${(sessions.length > 0 ? sessions.slice(0, 8) : generatePortfolioSessions()).map((s, i) => `
          <div class="glass-card" style="padding:16px 20px;display:flex;justify-content:space-between;align-items:center">
            <div style="display:flex;align-items:center;gap:16px">
              <div style="width:40px;height:40px;border-radius:var(--radius-md);background:var(--glass-bg-active);display:flex;align-items:center;justify-content:center;font-size:18px">🎙️</div>
              <div>
                <div style="font-weight:600;font-size:var(--text-sm)">${s.script || 'Practice Session'}</div>
                <div style="font-size:var(--text-xs);color:var(--text-tertiary)">${formatDate(s.date)} · ${Math.round(s.duration || 120)}s · ${s.language || 'en-US'}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:16px">
              <div style="text-align:right">
                <span class="text-mono" style="font-size:var(--text-sm);font-weight:600">${s.score || 75}/100</span>
              </div>
              <span class="badge ${(s.score||75) >= 80 ? 'badge-success' : (s.score||75) >= 60 ? 'badge-warning' : 'badge-error'}">${(s.score||75) >= 80 ? 'Excellent' : (s.score||75) >= 60 ? 'Good' : 'Needs Work'}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  setTimeout(() => {
    const canvas = document.getElementById('portfolio-chart');
    if (canvas) {
      const data = Array.from({ length: 24 }, (_, i) => ({
        label: `W${Math.floor(i/4)+1}`,
        value: 50 + i * 1.8 + Math.random() * 8
      }));
      ChartRenderer.lineChart(canvas, data, { height: 200, color: '#10b981', colorEnd: '#06b6d4', maxY: 100 });
    }
  }, 100);
}

function generatePortfolioSessions() {
  const scripts = ['Tell Me About Yourself', 'Project Introduction', 'Free Practice', 'Sales Pitch Opening', 'Thesis Defense', 'Opening Statement', 'Meeting Someone New', 'Patient Consultation'];
  return scripts.map((s, i) => ({
    date: new Date(Date.now() - i * 2 * 86400000).toISOString(),
    script: s, duration: 60 + Math.random() * 180, score: 55 + Math.round(Math.random() * 40),
    language: 'en-US'
  }));
}
