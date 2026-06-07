// ============================================
// ORATOR — Practice Session Page
// ============================================

import { AudioEngine } from '../core/audio-engine.js';
import { SpeechEngine } from '../core/speech-engine.js';
import { GeminiCoach } from '../core/gemini-coach.js';
import { WaveformVisualizer } from '../components/waveform.js';
import { ChartRenderer } from '../components/charts.js';
import { scriptCategories, practiceScripts, languages } from '../data/scripts.js';
import { storage } from '../utils/storage.js';
import { formatTime, getScoreColor, getScoreLabel } from '../utils/helpers.js';

let audioEngine, speechEngine, geminiCoach, waveViz, specViz;
let isRecording = false;
let sessionTimer = null;
let sessionSeconds = 0;
let selectedScript = null;
let selectedLanguage = 'en-US';

export function renderPractice(container) {
  container.innerHTML = `
    <div class="page-container" style="max-width:1400px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
        <div>
          <h1 class="heading-2">Practice Session</h1>
          <p class="text-secondary" style="font-size:var(--text-sm);margin-top:4px">Select a script and start speaking. Your voice will be analyzed in real-time.</p>
        </div>
        <div style="display:flex;gap:12px;align-items:center">
          <select id="lang-select" class="input-field" style="width:180px;padding:8px 12px;font-size:var(--text-sm)">
            ${languages.map(l => `<option value="${l.code}" ${l.code === selectedLanguage ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Script Selector -->
      <div id="script-section" class="mb-6">
        <div class="label mb-4" style="color:var(--text-tertiary)">SELECT A DOMAIN</div>
        <div class="script-selector mb-6">
          ${scriptCategories.map(c => `
            <div class="script-option" data-category="${c.id}">
              <div class="script-option__icon">${c.icon}</div>
              <div class="script-option__name">${c.name}</div>
            </div>
          `).join('')}
        </div>

        <div id="script-list" class="mb-6" style="display:none">
          <div class="label mb-4" style="color:var(--text-tertiary)">CHOOSE A SCRIPT</div>
          <div id="script-items" class="grid-2"></div>
        </div>

        <div id="custom-script-area" class="mb-6">
          <div class="label mb-4" style="color:var(--text-tertiary)">OR PASTE YOUR OWN</div>
          <textarea id="custom-script" class="input-field" style="min-height:100px;resize:vertical;line-height:1.7" placeholder="Type or paste any text you want to practice reading aloud..."></textarea>
        </div>
      </div>

      <!-- Practice Area -->
      <div class="practice-page" id="practice-area">
        <div class="practice-main">
          <!-- Target Script Display -->
          <div id="target-display" class="glass-card" style="padding:20px;display:none">
            <div class="label mb-2">TARGET SCRIPT</div>
            <div id="target-text" style="font-size:var(--text-base);line-height:2;color:var(--text-secondary)"></div>
          </div>

          <!-- Waveform -->
          <div class="waveform-container">
            <span class="waveform-label">WAVEFORM</span>
            <canvas id="waveform-canvas"></canvas>
          </div>

          <!-- Spectrum -->
          <div class="spectrum-container">
            <span class="waveform-label">FREQUENCY SPECTRUM</span>
            <canvas id="spectrum-canvas"></canvas>
          </div>

          <!-- Live Transcript -->
          <div class="transcript-box" id="transcript-box">
            <div style="color:var(--text-muted);font-style:italic;font-size:var(--text-base)" id="transcript-placeholder">
              Your speech will appear here in real-time as you speak. Words will be color-coded: 
              <span style="color:var(--success)">● green</span> for accurate, 
              <span style="color:var(--warning)">● yellow</span> for close, 
              <span style="color:var(--error)">● red</span> for mismatch, and 
              <span style="color:var(--warning);text-decoration:underline wavy var(--warning)">fillers</span> will be flagged.
            </div>
            <div id="transcript-content" style="display:none"></div>
          </div>

          <!-- Controls -->
          <div class="recording-controls">
            <button class="btn btn-secondary btn-icon" id="btn-reset" title="Reset">🔄</button>
            <button class="record-btn" id="btn-record" title="Start Recording">🎙️</button>
            <div style="text-align:center;min-width:80px">
              <div class="text-mono" style="font-size:var(--text-2xl);font-weight:700" id="timer">0:00</div>
              <div style="font-size:var(--text-xs);color:var(--text-tertiary)">Duration</div>
            </div>
          </div>
        </div>

        <!-- Metrics Sidebar -->
        <div class="practice-sidebar">
          <div class="metric-card glass-card">
            <div class="metric-card__label">Words Per Minute</div>
            <div class="metric-card__value" id="live-wpm">0 <span class="metric-card__unit">WPM</span></div>
            <div class="progress-bar mt-4"><div class="progress-bar__fill" id="wpm-bar" style="width:0%"></div></div>
            <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:10px;color:var(--text-muted)"><span>Slow</span><span>Natural</span><span>Fast</span></div>
          </div>

          <div class="metric-card glass-card">
            <div class="metric-card__label">Filler Words</div>
            <div class="metric-card__value" id="live-fillers">0 <span class="metric-card__unit">detected</span></div>
          </div>

          <div class="metric-card glass-card">
            <div class="metric-card__label">Clarity Score</div>
            <div class="metric-card__value" id="live-clarity">— <span class="metric-card__unit">%</span></div>
          </div>

          <div class="metric-card glass-card">
            <div class="metric-card__label">Pitch (Hz)</div>
            <div class="metric-card__value" id="live-pitch">— <span class="metric-card__unit">Hz</span></div>
          </div>

          <div class="metric-card glass-card">
            <div class="metric-card__label">Volume Level</div>
            <div style="height:8px;background:var(--glass-bg-hover);border-radius:4px;overflow:hidden;margin-top:8px">
              <div id="volume-bar" style="height:100%;background:var(--accent-gradient);border-radius:4px;width:0%;transition:width 0.1s"></div>
            </div>
          </div>

          <div class="metric-card glass-card">
            <div class="metric-card__label">Emotional Authenticity</div>
            <div id="emotion-score" style="margin-top:8px;position:relative;height:60px"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Results Overlay -->
    <div id="results-overlay" class="results-overlay" style="display:none">
      <div class="results-card">
        <h2 class="heading-2 mb-4">Session Complete! 🎉</h2>
        
        <!-- Tab Switcher -->
        <div class="results-tabs">
          <button class="results-tab active" data-tab="metrics">📊 Metrics</button>
          <button class="results-tab" data-tab="ai-coach">🤖 AI Coach</button>
        </div>

        <!-- Metrics Tab -->
        <div id="tab-metrics" class="results-tab-content active">
          <div id="results-ring" class="results-score" style="margin:0 auto 24px"></div>
          <div id="results-label" style="font-size:var(--text-xl);font-weight:600;margin-bottom:24px"></div>
          <div class="results-metrics" id="results-metrics"></div>
        </div>

        <!-- AI Coach Tab -->
        <div id="tab-ai-coach" class="results-tab-content">
          <div id="ai-coach-content">
            <div class="ai-loading">
              <div class="ai-loading__icon">🤖</div>
              <div class="ai-loading__text">Gemini is analyzing your speech...</div>
              <div class="ai-loading__bar"><div class="ai-loading__bar-fill"></div></div>
            </div>
          </div>
        </div>

        <div style="margin-top:24px;display:flex;gap:12px;justify-content:center">
          <button class="btn btn-secondary" id="results-close">Back to Practice</button>
          <button class="btn btn-primary" id="results-retry">Practice Again</button>
        </div>
      </div>
    </div>
  `;

  initPractice();
}

function initPractice() {
  audioEngine = new AudioEngine();
  speechEngine = new SpeechEngine();
  geminiCoach = new GeminiCoach();
  
  const waveCanvas = document.getElementById('waveform-canvas');
  const specCanvas = document.getElementById('spectrum-canvas');
  
  if (waveCanvas) {
    waveViz = new WaveformVisualizer(waveCanvas, { color: '#7c3aed', colorEnd: '#06b6d4' });
    waveViz.startIdle();
  }
  if (specCanvas) {
    specViz = new WaveformVisualizer(specCanvas, { color: '#06b6d4', colorEnd: '#7c3aed' });
  }

  // Language select
  document.getElementById('lang-select')?.addEventListener('change', (e) => {
    selectedLanguage = e.target.value;
    speechEngine.setLanguage(selectedLanguage);
  });

  // Script category selection
  document.querySelectorAll('.script-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.script-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      showScriptList(opt.dataset.category);
    });
  });

  // Record button
  document.getElementById('btn-record')?.addEventListener('click', toggleRecording);
  document.getElementById('btn-reset')?.addEventListener('click', resetSession);
  document.getElementById('results-close')?.addEventListener('click', () => {
    document.getElementById('results-overlay').style.display = 'none';
  });
  document.getElementById('results-retry')?.addEventListener('click', () => {
    document.getElementById('results-overlay').style.display = 'none';
    resetSession();
  });

  // Tab switching
  document.querySelectorAll('.results-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.results-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.results-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab)?.classList.add('active');
    });
  });

  // Audio data listener
  audioEngine.on('data', (data) => {
    if (waveViz) waveViz.drawWave(data.timeData);
    if (specViz) specViz.drawBars(data.freqData);
    
    // Update volume bar
    const volBar = document.getElementById('volume-bar');
    if (volBar) volBar.style.width = Math.min(data.volume * 500, 100) + '%';

    // Update pitch
    const pitchEl = document.getElementById('live-pitch');
    if (pitchEl && data.pitch > 0) pitchEl.innerHTML = `${Math.round(data.pitch)} <span class="metric-card__unit">Hz</span>`;
  });

  // Speech result listener
  speechEngine.on('result', (data) => {
    updateTranscript(data);
    updateLiveMetrics();
  });

  speechEngine.on('interim', (data) => {
    const content = document.getElementById('transcript-content');
    const interim = content?.querySelector('.interim');
    if (interim) interim.textContent = data.text;
    else if (content) {
      const span = document.createElement('span');
      span.className = 'interim';
      span.style.cssText = 'color:var(--text-muted);font-style:italic';
      span.textContent = data.text;
      content.appendChild(span);
    }
  });

  // Init emotion score ring
  const emotionEl = document.getElementById('emotion-score');
  if (emotionEl) ChartRenderer.ringChart(emotionEl, 0, 100, { size: 60, stroke: 5, label: 'Score' });
}

function showScriptList(category) {
  const scripts = practiceScripts[category] || [];
  const listEl = document.getElementById('script-list');
  const itemsEl = document.getElementById('script-items');
  if (!listEl || !itemsEl) return;

  listEl.style.display = 'block';
  itemsEl.innerHTML = scripts.map(s => `
    <div class="glass-card glass-card--interactive" style="padding:20px;cursor:pointer" data-script-id="${s.id}" data-category="${category}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <h3 style="font-weight:600;font-size:var(--text-base)">${s.title}</h3>
        <span class="badge ${s.difficulty === 'beginner' ? 'badge-success' : s.difficulty === 'intermediate' ? 'badge-warning' : 'badge-error'}">${s.difficulty}</span>
      </div>
      <p style="color:var(--text-tertiary);font-size:var(--text-sm);margin-top:8px;line-height:1.5">${s.text.substring(0, 100)}...</p>
      <div style="margin-top:8px;font-size:var(--text-xs);color:var(--text-muted)">Target: ${s.targetWPM} WPM</div>
    </div>
  `).join('');

  itemsEl.querySelectorAll('[data-script-id]').forEach(el => {
    el.addEventListener('click', () => {
      const sid = el.dataset.scriptId;
      const cat = el.dataset.category;
      selectedScript = practiceScripts[cat]?.find(s => s.id === sid);
      if (selectedScript) {
        document.getElementById('target-display').style.display = 'block';
        document.getElementById('target-text').textContent = selectedScript.text;
        document.getElementById('custom-script').value = '';
      }
    });
  });
}

async function toggleRecording() {
  const btn = document.getElementById('btn-record');
  if (!isRecording) {
    const started = await audioEngine.start();
    if (!started) {
      alert('Microphone access is required. Please allow microphone access and try again.');
      return;
    }
    speechEngine.setLanguage(selectedLanguage);
    speechEngine.start();
    
    if (waveViz) waveViz.stopIdle();
    
    isRecording = true;
    btn.classList.add('recording');
    btn.textContent = '⏹';
    sessionSeconds = 0;
    sessionTimer = setInterval(() => {
      sessionSeconds++;
      document.getElementById('timer').textContent = formatTime(sessionSeconds);
      updateLiveMetrics();
    }, 1000);

    document.getElementById('transcript-placeholder').style.display = 'none';
    document.getElementById('transcript-content').style.display = 'block';
    document.getElementById('transcript-content').innerHTML = '';

  } else {
    isRecording = false;
    btn.classList.remove('recording');
    btn.textContent = '🎙️';
    clearInterval(sessionTimer);

    audioEngine.stop();
    speechEngine.stop();
    
    if (waveViz) waveViz.startIdle();

    showResults();
  }
}

function updateTranscript(data) {
  const content = document.getElementById('transcript-content');
  if (!content) return;
  
  // Remove interim
  const interim = content.querySelector('.interim');
  if (interim) interim.remove();

  const targetWords = selectedScript ? selectedScript.text.toLowerCase().split(/\s+/) : [];
  const langKey = selectedLanguage.split('-')[0];
  const fillers = speechEngine.fillerPatterns[langKey] || speechEngine.fillerPatterns['en'];

  data.words.forEach((word, i) => {
    const span = document.createElement('span');
    span.className = 'transcript-word';
    const w = word.toLowerCase().replace(/[^a-zA-Z']/g, '');
    
    if (fillers.includes(w)) {
      span.classList.add('transcript-word--filler');
      span.textContent = word + ' ';
      span.title = 'Filler word detected';
    } else if (targetWords.length > 0) {
      const wordIndex = speechEngine.words.length - data.words.length + i;
      if (wordIndex < targetWords.length) {
        const target = targetWords[wordIndex].replace(/[^a-zA-Z']/g, '');
        if (w === target) span.classList.add('transcript-word--correct');
        else if (speechEngine.levenshtein(w, target) <= 2) span.classList.add('transcript-word--close');
        else span.classList.add('transcript-word--wrong');
      }
      span.textContent = word + ' ';
    } else {
      if (fillers.includes(w)) span.classList.add('transcript-word--filler');
      else span.classList.add('transcript-word--correct');
      span.textContent = word + ' ';
    }
    content.appendChild(span);
  });

  content.scrollTop = content.scrollHeight;
}

function updateLiveMetrics() {
  const wpm = speechEngine.getWPM();
  const fillerCount = speechEngine.getFillerCount();
  
  document.getElementById('live-wpm').innerHTML = `${wpm} <span class="metric-card__unit">WPM</span>`;
  document.getElementById('live-fillers').innerHTML = `${fillerCount} <span class="metric-card__unit">detected</span>`;
  
  // WPM progress bar (optimal 120-160)
  const wpmPct = Math.min((wpm / 180) * 100, 100);
  const wpmBar = document.getElementById('wpm-bar');
  if (wpmBar) {
    wpmBar.style.width = wpmPct + '%';
    wpmBar.style.background = (wpm >= 100 && wpm <= 160) ? 'var(--success)' : (wpm >= 80 && wpm <= 180) ? 'var(--warning)' : 'var(--error)';
  }

  // Clarity (if script selected)
  if (selectedScript || document.getElementById('custom-script')?.value) {
    const targetText = selectedScript?.text || document.getElementById('custom-script')?.value || '';
    const clarity = speechEngine.getClarityScore(targetText);
    document.getElementById('live-clarity').innerHTML = `${clarity} <span class="metric-card__unit">%</span>`;
  }

  // Emotion score (simulated from pitch variance + volume variance)
  if (audioEngine.pitchHistory.length > 10) {
    const pitchVar = audioEngine.getPitchVariance();
    const avgVol = audioEngine.getAverageVolume();
    const emotionScore = Math.min(100, Math.round(
      (Math.min(pitchVar / 50, 1) * 40) + (Math.min(avgVol * 10, 1) * 30) + (Math.min(wpm / 150, 1) * 30)
    ));
    const emotionEl = document.getElementById('emotion-score');
    if (emotionEl) ChartRenderer.ringChart(emotionEl, emotionScore, 100, { size: 60, stroke: 5, label: 'EAS' });
  }
}

function showResults() {
  const sessionData = speechEngine.getSessionData();
  const targetText = selectedScript?.text || document.getElementById('custom-script')?.value || '';
  const clarity = targetText ? speechEngine.getClarityScore(targetText) : 75;
  const pitchVar = audioEngine.getPitchVariance();
  const avgVol = audioEngine.getAverageVolume();
  
  const emotionScore = Math.min(100, Math.round(
    (Math.min(pitchVar / 50, 1) * 40) + (Math.min(avgVol * 10, 1) * 30) + (Math.min(sessionData.wpm / 150, 1) * 30)
  ));
  
  // Overall score
  const wpmScore = sessionData.wpm >= 100 && sessionData.wpm <= 160 ? 100 : Math.max(0, 100 - Math.abs(sessionData.wpm - 130));
  const fillerPenalty = Math.min(sessionData.fillerCount * 5, 30);
  const overallScore = Math.round((clarity * 0.4 + wpmScore * 0.25 + emotionScore * 0.2 + (100 - fillerPenalty) * 0.15));

  // Save session
  storage.saveSession({
    script: selectedScript?.title || 'Free Practice',
    wpm: sessionData.wpm,
    fillers: sessionData.fillerCount,
    clarity,
    score: overallScore,
    duration: sessionData.duration,
    language: selectedLanguage,
    emotionScore,
    wordCount: sessionData.wordCount
  });
  storage.incrementStreak();

  // Show results — metrics tab first
  const overlay = document.getElementById('results-overlay');
  overlay.style.display = 'flex';

  // Reset tabs to metrics
  document.querySelectorAll('.results-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.results-tab-content').forEach(c => c.classList.remove('active'));
  document.querySelector('[data-tab="metrics"]')?.classList.add('active');
  document.getElementById('tab-metrics')?.classList.add('active');

  const ring = document.getElementById('results-ring');
  ChartRenderer.ringChart(ring, overallScore, 100, {
    size: 140, stroke: 10,
    color: overallScore >= 80 ? '#10b981' : overallScore >= 60 ? '#f59e0b' : '#f43f5e',
    colorEnd: '#06b6d4',
    label: getScoreLabel(overallScore)
  });

  document.getElementById('results-label').textContent = getScoreLabel(overallScore);
  document.getElementById('results-label').style.color = getScoreColor(overallScore);

  document.getElementById('results-metrics').innerHTML = `
    <div class="glass-card" style="padding:16px;text-align:center">
      <div style="font-family:var(--font-mono);font-size:var(--text-2xl);font-weight:700">${sessionData.wpm}</div>
      <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">WPM</div>
    </div>
    <div class="glass-card" style="padding:16px;text-align:center">
      <div style="font-family:var(--font-mono);font-size:var(--text-2xl);font-weight:700">${clarity}%</div>
      <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Clarity</div>
    </div>
    <div class="glass-card" style="padding:16px;text-align:center">
      <div style="font-family:var(--font-mono);font-size:var(--text-2xl);font-weight:700">${sessionData.fillerCount}</div>
      <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Fillers</div>
    </div>
    <div class="glass-card" style="padding:16px;text-align:center">
      <div style="font-family:var(--font-mono);font-size:var(--text-2xl);font-weight:700">${emotionScore}</div>
      <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Emotion</div>
    </div>
    <div class="glass-card" style="padding:16px;text-align:center">
      <div style="font-family:var(--font-mono);font-size:var(--text-2xl);font-weight:700">${formatTime(sessionData.duration)}</div>
      <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Duration</div>
    </div>
    <div class="glass-card" style="padding:16px;text-align:center">
      <div style="font-family:var(--font-mono);font-size:var(--text-2xl);font-weight:700">${Math.round(audioEngine.getAveragePitch())}</div>
      <div style="font-size:var(--text-xs);color:var(--text-tertiary);margin-top:4px">Avg Pitch Hz</div>
    </div>
  `;

  // Fire Gemini AI Coach analysis in background
  const aiContent = document.getElementById('ai-coach-content');
  aiContent.innerHTML = `
    <div class="ai-loading">
      <div class="ai-loading__icon">🤖</div>
      <div class="ai-loading__text">Gemini is analyzing your speech...</div>
      <div class="ai-loading__bar"><div class="ai-loading__bar-fill"></div></div>
    </div>
  `;

  geminiCoach.analyzeSession({
    transcript: sessionData.transcript,
    targetScript: targetText,
    wpm: sessionData.wpm,
    fillerCount: sessionData.fillerCount,
    fillerWords: sessionData.fillerWords,
    clarity,
    pitchAvg: audioEngine.getAveragePitch(),
    pitchVariance: pitchVar,
    pauses: audioEngine.pauses,
    emotionScores: {
      confidence: Math.round(50 + (pitchVar < 30 ? 20 : -10)),
      engagement: Math.round(50 + (pitchVar > 30 ? 20 : -10)),
      energy: Math.round(avgVol * 500),
      naturalness: Math.round(50 + (sessionData.wpm >= 100 && sessionData.wpm <= 170 ? 25 : -10))
    },
    duration: sessionData.duration,
    wordCount: sessionData.wordCount,
    language: selectedLanguage
  }).then(coaching => {
    renderAICoachPanel(coaching);
  });
}

function renderAICoachPanel(coaching) {
  const container = document.getElementById('ai-coach-content');
  if (!container) return;

  const scoreColor = coaching.overallScore >= 80 ? 'var(--success)' : coaching.overallScore >= 60 ? 'var(--warning)' : 'var(--error)';

  container.innerHTML = `
    <!-- Verdict -->
    <div class="ai-verdict">
      <div class="ai-verdict__score" style="color:${scoreColor}">${coaching.overallScore}</div>
      <div class="ai-verdict__text">${coaching.overallVerdict}</div>
      <div class="ai-verdict__source">${coaching.source === 'gemini' ? '✨ Powered by Gemini AI' : '⚡ Local Analysis'}</div>
    </div>

    <!-- Strengths & Improvements -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
      <div class="glass-card" style="padding:16px">
        <div style="font-size:var(--text-xs);font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--success);margin-bottom:8px">💪 Strengths</div>
        ${coaching.topStrengths.map(s => `<div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:4px">✓ ${s}</div>`).join('')}
      </div>
      <div class="glass-card" style="padding:16px">
        <div style="font-size:var(--text-xs);font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--warning);margin-bottom:8px">🎯 Work On</div>
        ${coaching.topImprovements.map(s => `<div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:4px">→ ${s}</div>`).join('')}
      </div>
    </div>

    <!-- Annotated Transcript -->
    ${coaching.annotatedTranscript ? `
    <div class="ai-section">
      <div class="ai-section__title">📝 Annotated Transcript</div>
      <div class="annotated-transcript">${formatAnnotatedTranscript(coaching.annotatedTranscript)}</div>
    </div>` : ''}

    <!-- Pause Map -->
    ${coaching.pauseMap.length > 0 ? `
    <div class="ai-section">
      <div class="ai-section__title">⏸️ Where to Pause</div>
      <div class="coaching-cards">
        ${coaching.pauseMap.map(p => `
          <div class="coaching-card coaching-card--pause">
            <div class="coaching-card__badge pause-${p.duration}">${p.duration === 'short' ? '0.3s' : p.duration === 'medium' ? '0.8s' : '1.5s'}</div>
            <div class="coaching-card__body">
              <div class="coaching-card__highlight">After: "${p.afterWord}"</div>
              <div class="coaching-card__reason">${p.reason}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    <!-- Pacing Notes -->
    ${coaching.pacingNotes.length > 0 ? `
    <div class="ai-section">
      <div class="ai-section__title">🏃 Pacing</div>
      <div class="coaching-cards">
        ${coaching.pacingNotes.map(p => `
          <div class="coaching-card coaching-card--${p.type}">
            <div class="coaching-card__icon">${p.type === 'slow_down' ? '🐢' : p.type === 'speed_up' ? '⚡' : '✅'}</div>
            <div class="coaching-card__body">
              <div class="coaching-card__highlight">${p.segment}</div>
              <div class="coaching-card__reason">${p.suggestion}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    <!-- Emphasis Words -->
    ${coaching.emphasisWords.length > 0 ? `
    <div class="ai-section">
      <div class="ai-section__title">🔊 Words to Emphasize</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${coaching.emphasisWords.map(e => `
          <div class="emphasis-chip" title="${e.reason}">
            <strong>${e.word}</strong>
            <span class="emphasis-chip__reason">${e.reason}</span>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    <!-- Filler Fixes -->
    ${coaching.fillerFixes.length > 0 ? `
    <div class="ai-section">
      <div class="ai-section__title">🚫 Filler Word Fixes</div>
      <div class="coaching-cards">
        ${coaching.fillerFixes.map(f => `
          <div class="coaching-card coaching-card--filler">
            <div class="coaching-card__body">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <span style="text-decoration:line-through;color:var(--error);font-weight:600">${f.filler}</span>
                <span style="color:var(--text-muted)">→</span>
                <span style="color:var(--success);font-weight:600">${f.replacement}</span>
              </div>
              <div class="coaching-card__reason">${f.tip}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    <!-- Tone Assessment -->
    <div class="ai-section">
      <div class="ai-section__title">🎭 Tone & Delivery</div>
      <div class="glass-card" style="padding:16px">
        <div style="display:flex;gap:24px;margin-bottom:12px">
          <div>
            <div style="font-size:var(--text-xs);color:var(--text-tertiary);text-transform:uppercase;margin-bottom:4px">Current</div>
            <div style="font-size:var(--text-sm);font-weight:600;color:var(--warning)">${coaching.toneAssessment.current}</div>
          </div>
          <div style="color:var(--text-muted);display:flex;align-items:center">→</div>
          <div>
            <div style="font-size:var(--text-xs);color:var(--text-tertiary);text-transform:uppercase;margin-bottom:4px">Target</div>
            <div style="font-size:var(--text-sm);font-weight:600;color:var(--success)">${coaching.toneAssessment.target}</div>
          </div>
        </div>
        ${coaching.toneAssessment.tips?.map(tip => `
          <div style="font-size:var(--text-sm);color:var(--text-secondary);padding:6px 0;border-top:1px solid var(--glass-border)">💡 ${tip}</div>
        `).join('') || ''}
      </div>
    </div>
  `;
}

function formatAnnotatedTranscript(text) {
  return text
    .replace(/\[PAUSE:short\]/g, '<span class="pause-marker pause-short" title="Short pause (0.3s)">▸</span>')
    .replace(/\[PAUSE:medium\]/g, '<span class="pause-marker pause-medium" title="Medium pause (0.8s)">▸▸</span>')
    .replace(/\[PAUSE:long\]/g, '<span class="pause-marker pause-long" title="Long pause (1.5s)">▸▸▸</span>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="emphasis-word">$1</strong>');
}

function resetSession() {
  if (isRecording) toggleRecording();
  sessionSeconds = 0;
  document.getElementById('timer').textContent = '0:00';
  document.getElementById('transcript-placeholder').style.display = 'block';
  document.getElementById('transcript-content').style.display = 'none';
  document.getElementById('live-wpm').innerHTML = '0 <span class="metric-card__unit">WPM</span>';
  document.getElementById('live-fillers').innerHTML = '0 <span class="metric-card__unit">detected</span>';
  document.getElementById('live-clarity').innerHTML = '— <span class="metric-card__unit">%</span>';
  document.getElementById('live-pitch').innerHTML = '— <span class="metric-card__unit">Hz</span>';
  document.getElementById('volume-bar').style.width = '0%';
  document.getElementById('wpm-bar').style.width = '0%';
}
