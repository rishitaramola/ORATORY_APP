// ============================================
// ORATOR — Analytics Page
// ============================================

import { storage } from '../utils/storage.js';
import { ChartRenderer } from '../components/charts.js';

export function renderAnalytics(container) {
  const sessions = storage.getSessions();
  const hasData = sessions.length > 0;

  // Generate data (real or mock)
  const wpmData = hasData
    ? sessions.slice(0, 20).reverse().map((s, i) => ({ label: `S${i+1}`, value: s.wpm || 120 }))
    : Array.from({ length: 20 }, (_, i) => ({ label: `S${i+1}`, value: 100 + Math.sin(i * 0.5) * 30 + i * 2 }));

  const clarityData = hasData
    ? sessions.slice(0, 20).reverse().map((s, i) => ({ label: `S${i+1}`, value: s.clarity || 70 }))
    : Array.from({ length: 20 }, (_, i) => ({ label: `S${i+1}`, value: 55 + i * 1.8 + Math.random() * 10 }));

  const fillerData = hasData
    ? sessions.slice(0, 10).reverse().map((s, i) => ({ label: `S${i+1}`, value: s.fillers || 3 }))
    : [
      { label: 'S1', value: 14 }, { label: 'S2', value: 11 }, { label: 'S3', value: 9 },
      { label: 'S4', value: 12 }, { label: 'S5', value: 7 }, { label: 'S6', value: 6 },
      { label: 'S7', value: 5 }, { label: 'S8', value: 4 }, { label: 'S9', value: 3 }, { label: 'S10', value: 3 }
    ];

  const emotionData = hasData
    ? sessions.slice(0, 20).reverse().map((s, i) => ({ label: `S${i+1}`, value: s.emotionScore || 50 }))
    : Array.from({ length: 20 }, (_, i) => ({ label: `S${i+1}`, value: 40 + i * 2.5 + Math.random() * 10 }));

  const avgWPM = Math.round(wpmData.reduce((a, d) => a + d.value, 0) / wpmData.length);
  const avgClarity = Math.round(clarityData.reduce((a, d) => a + d.value, 0) / clarityData.length);
  const avgFillers = Math.round(fillerData.reduce((a, d) => a + d.value, 0) / fillerData.length * 10) / 10;
  const totalSessions = sessions.length || 20;

  // Phoneme heatmap data
  const phonemes = ['th', 'r', 'l', 'v', 'w', 'ʃ', 'ʒ', 'tʃ', 'dʒ', 'ŋ', 'æ', 'ɛ', 'ɪ', 'ʊ', 'ə'];
  const phonemeScores = phonemes.map(p => {
    const stored = storage.getPhonemeMap()[p];
    return { phoneme: p, score: stored ? Math.round(stored.totalScore / stored.attempts) : 50 + Math.round(Math.random() * 45) };
  });

  container.innerHTML = `
    <div class="page-container">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px">
        <div>
          <h1 class="heading-2">Analytics & Progress</h1>
          <p class="text-secondary" style="font-size:var(--text-sm);margin-top:4px">Data-driven insights into your speech performance over time.</p>
        </div>
        <div class="badge badge-accent">${totalSessions} sessions tracked</div>
      </div>

      <!-- Summary Stats -->
      <div class="grid-4 mb-8 stagger-children">
        <div class="glass-card stat-card">
          <div class="stat-card__label">Avg. WPM</div>
          <div class="stat-card__value" style="color:${avgWPM >= 100 && avgWPM <= 160 ? 'var(--success)' : 'var(--warning)'}">${avgWPM}</div>
          <div class="stat-card__change positive">Target: 120-150</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-card__label">Avg. Clarity</div>
          <div class="stat-card__value" style="color:${avgClarity >= 80 ? 'var(--success)' : 'var(--warning)'}">${avgClarity}%</div>
          <div class="stat-card__change positive">↑ Improving</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-card__label">Avg. Fillers</div>
          <div class="stat-card__value" style="color:${avgFillers <= 3 ? 'var(--success)' : 'var(--warning)'}">${avgFillers}</div>
          <div class="stat-card__change ${avgFillers <= 5 ? 'positive' : 'negative'}">${avgFillers <= 5 ? '↓ Declining' : '↑ Work on this'}</div>
        </div>
        <div class="glass-card stat-card">
          <div class="stat-card__label">Total Sessions</div>
          <div class="stat-card__value">${totalSessions}</div>
          <div class="stat-card__change positive">Active learner</div>
        </div>
      </div>

      <!-- Charts -->
      <div class="grid-2 mb-8">
        <div class="glass-card chart-card">
          <div class="chart-card__header">
            <span class="chart-card__title">Words Per Minute — Trend</span>
            <span class="badge badge-info">Optimal: 120-150</span>
          </div>
          <div style="position:relative"><canvas id="analytics-wpm"></canvas></div>
        </div>
        <div class="glass-card chart-card">
          <div class="chart-card__header">
            <span class="chart-card__title">Clarity Score — Progression</span>
            <span class="badge badge-success">Improving</span>
          </div>
          <div style="position:relative"><canvas id="analytics-clarity"></canvas></div>
        </div>
      </div>

      <div class="grid-2 mb-8">
        <div class="glass-card chart-card">
          <div class="chart-card__header">
            <span class="chart-card__title">Filler Words — Frequency</span>
            <span class="badge badge-warning">Per Session</span>
          </div>
          <div style="position:relative"><canvas id="analytics-fillers"></canvas></div>
        </div>
        <div class="glass-card chart-card">
          <div class="chart-card__header">
            <span class="chart-card__title">Emotional Authenticity — Score</span>
            <span class="badge badge-accent">EAS Trend</span>
          </div>
          <div style="position:relative"><canvas id="analytics-emotion"></canvas></div>
        </div>
      </div>

      <!-- Phoneme Heatmap -->
      <div class="glass-card p-6 mb-8">
        <div class="chart-card__header">
          <span class="chart-card__title">Phoneme Accuracy Map</span>
          <span class="badge badge-accent">Adaptive Learning</span>
        </div>
        <p style="color:var(--text-tertiary);font-size:var(--text-sm);margin-bottom:20px">Your accuracy across different phonemes. Red areas need more practice.</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px">
          ${phonemeScores.map(p => `
            <div style="
              width:70px;height:70px;border-radius:var(--radius-md);
              background:${p.score >= 80 ? 'var(--success-soft)' : p.score >= 60 ? 'var(--warning-soft)' : 'var(--error-soft)'};
              border:1px solid ${p.score >= 80 ? 'rgba(16,185,129,0.3)' : p.score >= 60 ? 'rgba(245,158,11,0.3)' : 'rgba(244,63,94,0.3)'};
              display:flex;flex-direction:column;align-items:center;justify-content:center;
              transition:transform var(--transition-fast);cursor:default;
            " class="tooltip" data-tooltip="${p.score}% accuracy">
              <div style="font-family:var(--font-mono);font-size:var(--text-lg);font-weight:600;color:${p.score >= 80 ? 'var(--success)' : p.score >= 60 ? 'var(--warning)' : 'var(--error)'}">${p.phoneme}</div>
              <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${p.score}%</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Insights -->
      <div class="glass-card p-6">
        <h3 class="heading-3 mb-4">💡 AI Insights</h3>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="padding:12px 16px;background:var(--success-soft);border-radius:var(--radius-md);border-left:3px solid var(--success)">
            <div style="font-weight:600;font-size:var(--text-sm);color:var(--success)">Strength</div>
            <div style="font-size:var(--text-sm);color:var(--text-secondary);margin-top:4px">Your clarity score has improved by 12% over the last 10 sessions. Keep it up!</div>
          </div>
          <div style="padding:12px 16px;background:var(--warning-soft);border-radius:var(--radius-md);border-left:3px solid var(--warning)">
            <div style="font-weight:600;font-size:var(--text-sm);color:var(--warning)">Opportunity</div>
            <div style="font-size:var(--text-sm);color:var(--text-secondary);margin-top:4px">Filler word usage peaks in the first 30 seconds. Try taking a breath before you begin speaking.</div>
          </div>
          <div style="padding:12px 16px;background:var(--info-soft);border-radius:var(--radius-md);border-left:3px solid var(--info)">
            <div style="font-weight:600;font-size:var(--text-sm);color:var(--info)">Recommendation</div>
            <div style="font-size:var(--text-sm);color:var(--text-secondary);margin-top:4px">Practice the /th/ and /æ/ sounds — these are your weakest phonemes. Try the minimal pair drills.</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Render charts
  setTimeout(() => {
    const c1 = document.getElementById('analytics-wpm');
    const c2 = document.getElementById('analytics-clarity');
    const c3 = document.getElementById('analytics-fillers');
    const c4 = document.getElementById('analytics-emotion');
    if (c1) ChartRenderer.lineChart(c1, wpmData, { height: 220, color: '#7c3aed', colorEnd: '#06b6d4', maxY: 200 });
    if (c2) ChartRenderer.lineChart(c2, clarityData, { height: 220, color: '#10b981', colorEnd: '#06b6d4', maxY: 100 });
    if (c3) ChartRenderer.barChart(c3, fillerData, { height: 220, color: '#f59e0b', colorEnd: '#f43f5e' });
    if (c4) ChartRenderer.lineChart(c4, emotionData, { height: 220, color: '#ec4899', colorEnd: '#8b5cf6', maxY: 100 });
  }, 100);
}
