// ============================================
// ORATOR — Landing Page
// ============================================

import { createElement, animateValue } from '../utils/helpers.js';
import { WaveformVisualizer } from '../components/waveform.js';

export function renderLanding(container, router) {
  container.innerHTML = `
    <div class="landing">
      <!-- HERO -->
      <section class="landing__hero" id="hero">
        <div class="landing__badge">
          <span class="dot"></span>
          <span>Language-Agnostic Speech Mastery</span>
        </div>

        <h1 class="landing__title">
          Master the <span class="text-gradient">Music</span> of
          <br/>Every Language
        </h1>

        <p class="landing__subtitle">
          Go beyond vocabulary. Orator uses AI-powered acoustic analysis to perfect your
          pronunciation, rhythm, and emotional delivery — in any language on Earth.
        </p>

        <div class="landing__cta">
          <button class="btn btn-primary btn-lg" id="cta-start" style="font-size:1rem;padding:16px 40px">
            🎙️ Start Practicing Free
          </button>
          <button class="btn btn-secondary btn-lg" id="cta-demo" style="font-size:1rem;padding:16px 40px">
            ▶ See How It Works
          </button>
        </div>

        <div class="landing__waveform-bg">
          <canvas id="hero-waveform"></canvas>
        </div>
      </section>

      <!-- STATS -->
      <section class="landing__stats" id="stats-section">
        <div>
          <div class="landing__stat-value" id="stat-languages">0</div>
          <div class="landing__stat-label">Languages Supported</div>
        </div>
        <div>
          <div class="landing__stat-value" id="stat-users">0</div>
          <div class="landing__stat-label">Active Learners</div>
        </div>
        <div>
          <div class="landing__stat-value" id="stat-sessions">0</div>
          <div class="landing__stat-label">Sessions Completed</div>
        </div>
        <div>
          <div class="landing__stat-value" id="stat-accuracy">0</div>
          <div class="landing__stat-label">Avg. Improvement</div>
        </div>
      </section>

      <!-- FEATURES -->
      <section class="landing__features" id="features-section">
        <div class="landing__features-title">
          <div class="label" style="margin-bottom:12px;color:var(--accent-primary)">CORE FEATURES</div>
          <h2 class="heading-1">Everything You Need to<br/><span class="text-gradient">Sound Native</span></h2>
        </div>

        <div class="grid-3 stagger-children" style="margin-top:48px">
          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(124,58,237,0.15)">🎵</div>
            <h3 class="feature-card__title">Acoustic Engine</h3>
            <p class="feature-card__desc">Real-time pitch, pause, and prosody analysis using FFT-based signal processing. Your voice, decoded at the frequency level.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(16,185,129,0.15)">🤖</div>
            <h3 class="feature-card__title">AI Phonetic Coach</h3>
            <p class="feature-card__desc">Color-coded, phoneme-level feedback comparing your speech against native speaker baselines. Green, yellow, red — instantly see where you stand.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(6,182,212,0.15)">📊</div>
            <h3 class="feature-card__title">Session Analytics</h3>
            <p class="feature-card__desc">Track WPM, filler words, clarity scores, and pitch variance. Every session becomes actionable data for improvement.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(244,63,94,0.15)">💡</div>
            <h3 class="feature-card__title">Emotion & Intent</h3>
            <p class="feature-card__desc">Beyond accuracy — detect whether you sound confident, engaging, or robotic. Get an Emotional Authenticity Score for every session.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(245,158,11,0.15)">🎯</div>
            <h3 class="feature-card__title">Adaptive Learning</h3>
            <p class="feature-card__desc">Spaced repetition applied to pronunciation. Your weak phonemes surface more often until you master them. The system learns you.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(236,72,153,0.15)">👥</div>
            <h3 class="feature-card__title">Peer Practice Rooms</h3>
            <p class="feature-card__desc">Practice with real humans. Get AI metrics plus human feedback on confidence and charisma. No more isolated learning.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(59,130,246,0.15)">🎭</div>
            <h3 class="feature-card__title">Contextual Scripts</h3>
            <p class="feature-card__desc">Job interviews, medical consultations, courtroom arguments — practice domain-specific scenarios with register-appropriate evaluation.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(139,92,246,0.15)">🌍</div>
            <h3 class="feature-card__title">Cultural Register</h3>
            <p class="feature-card__desc">Know when to be formal vs casual, learn code-switching, and master the social contracts encoded in every language's speech.</p>
          </div>

          <div class="glass-card feature-card">
            <div class="feature-card__icon" style="background:rgba(34,211,238,0.15)">📹</div>
            <h3 class="feature-card__title">Multimodal Feedback</h3>
            <p class="feature-card__desc">Opt-in camera tracking for lip position, jaw movement, and articulatory coaching. See the correct mouth shape for every sound.</p>
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section style="padding:6rem 2rem;max-width:900px;margin:0 auto;text-align:center">
        <div class="label" style="margin-bottom:12px;color:var(--accent-primary)">HOW IT WORKS</div>
        <h2 class="heading-1 mb-8">Three Steps to <span class="text-gradient">Fluency</span></h2>

        <div style="display:flex;flex-direction:column;gap:2rem;text-align:left;margin-top:3rem">
          <div class="glass-card" style="padding:2rem;display:flex;gap:1.5rem;align-items:center">
            <div style="width:56px;height:56px;border-radius:50%;background:var(--accent-gradient);display:flex;align-items:center;justify-content:center;font-family:var(--font-heading);font-size:1.5rem;font-weight:800;flex-shrink:0">1</div>
            <div>
              <h3 class="heading-3">Choose Your Script</h3>
              <p class="text-secondary" style="margin-top:4px;font-size:var(--text-sm)">Select from 8 domains — job interviews, presentations, casual conversation, and more. Or paste your own text.</p>
            </div>
          </div>
          <div class="glass-card" style="padding:2rem;display:flex;gap:1.5rem;align-items:center">
            <div style="width:56px;height:56px;border-radius:50%;background:var(--accent-gradient);display:flex;align-items:center;justify-content:center;font-family:var(--font-heading);font-size:1.5rem;font-weight:800;flex-shrink:0">2</div>
            <div>
              <h3 class="heading-3">Speak & Get Real-Time Feedback</h3>
              <p class="text-secondary" style="margin-top:4px;font-size:var(--text-sm)">Watch your waveform, see color-coded phonetic feedback, and track WPM, fillers, and clarity as you speak.</p>
            </div>
          </div>
          <div class="glass-card" style="padding:2rem;display:flex;gap:1.5rem;align-items:center">
            <div style="width:56px;height:56px;border-radius:50%;background:var(--accent-gradient);display:flex;align-items:center;justify-content:center;font-family:var(--font-heading);font-size:1.5rem;font-weight:800;flex-shrink:0">3</div>
            <div>
              <h3 class="heading-3">Review, Improve, Repeat</h3>
              <p class="text-secondary" style="margin-top:4px;font-size:var(--text-sm)">Study your analytics dashboard, track progress over time, and let the adaptive system target your weak points.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section style="padding:6rem 2rem;text-align:center">
        <div class="glass-card" style="max-width:800px;margin:0 auto;padding:4rem;border:1px solid rgba(124,58,237,0.2);background:linear-gradient(135deg,rgba(124,58,237,0.08),rgba(6,182,212,0.04))">
          <h2 class="heading-1 mb-4">Ready to Sound <span class="text-gradient">Native</span>?</h2>
          <p class="text-secondary mb-8" style="font-size:var(--text-lg)">Join thousands of learners mastering the musicality of language. Start free, no credit card required.</p>
          <button class="btn btn-primary btn-lg" id="cta-bottom" style="font-size:1rem;padding:16px 48px">
            🚀 Launch Orator
          </button>
        </div>
      </section>

      <!-- FOOTER -->
      <footer style="padding:3rem 2rem;text-align:center;border-top:1px solid var(--glass-border)">
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:12px">
          <span style="font-size:20px">🎤</span>
          <span style="font-family:var(--font-heading);font-weight:800;font-size:var(--text-lg);background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">Orator</span>
        </div>
        <p style="color:var(--text-muted);font-size:var(--text-sm)">Language-Agnostic Speech Mastery Platform</p>
        <p style="color:var(--text-muted);font-size:var(--text-xs);margin-top:12px">© 2026 Orator. All rights reserved.</p>
      </footer>
    </div>
  `;

  // Animate stats on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateValue(document.getElementById('stat-languages'), 0, 40, 1500, '+');
        animateValue(document.getElementById('stat-users'), 0, 12000, 1800, '+');
        animateValue(document.getElementById('stat-sessions'), 0, 85000, 2000, '+');
        animateValue(document.getElementById('stat-accuracy'), 0, 34, 1200, '%');
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });
  const statsEl = document.getElementById('stats-section');
  if (statsEl) observer.observe(statsEl);

  // Hero waveform
  const heroCanvas = document.getElementById('hero-waveform');
  if (heroCanvas) {
    const viz = new WaveformVisualizer(heroCanvas, { color: '#7c3aed', colorEnd: '#06b6d4' });
    viz.startIdle();
  }

  // CTA buttons
  ['cta-start', 'cta-bottom', 'cta-demo'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => router.navigate('/dashboard'));
  });
}
