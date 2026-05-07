// ============================================
// ORATOR — Settings Page
// ============================================

import { storage } from '../utils/storage.js';
import { languages } from '../data/scripts.js';

export function renderSettings(container) {
  const profile = storage.getUserProfile();

  container.innerHTML = `
    <div class="page-container" style="max-width:800px">
      <h1 class="heading-2 mb-8">Settings</h1>

      <!-- Profile -->
      <div class="glass-card settings-section">
        <h2 class="settings-section__title">👤 Profile</h2>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Display Name</h4>
            <p>How you appear in practice rooms</p>
          </div>
          <input class="input-field" id="setting-name" value="${profile.name}" style="width:200px;text-align:right" />
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Native Language</h4>
            <p>Your first language</p>
          </div>
          <select class="input-field" id="setting-native" style="width:200px;padding:8px 12px;text-align:right">
            ${languages.map(l => `<option value="${l.code}" ${l.code === profile.nativeLanguage ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}
          </select>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Target Language</h4>
            <p>Language you're learning</p>
          </div>
          <select class="input-field" id="setting-target" style="width:200px;padding:8px 12px;text-align:right">
            ${languages.map(l => `<option value="${l.code}" ${l.code === profile.targetLanguage ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Audio -->
      <div class="glass-card settings-section">
        <h2 class="settings-section__title">🎙️ Audio & Speech</h2>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Noise Suppression</h4>
            <p>Reduce background noise during recording</p>
          </div>
          <div class="toggle active" id="toggle-noise" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Echo Cancellation</h4>
            <p>Prevent audio feedback loops</p>
          </div>
          <div class="toggle active" id="toggle-echo" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Auto-Gain Control</h4>
            <p>Automatically adjust microphone volume</p>
          </div>
          <div class="toggle active" id="toggle-gain" onclick="this.classList.toggle('active')"></div>
        </div>
      </div>

      <!-- Privacy -->
      <div class="glass-card settings-section">
        <h2 class="settings-section__title">🔒 Privacy & Data</h2>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>On-Device Processing</h4>
            <p>Process audio locally — never sent to cloud</p>
          </div>
          <div class="toggle active" id="toggle-local" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Camera Access</h4>
            <p>Enable front camera for multimodal feedback</p>
          </div>
          <div class="toggle" id="toggle-camera" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Contribute to Crowd Baseline</h4>
            <p>Share anonymized speech data to improve AI</p>
          </div>
          <div class="toggle" id="toggle-crowd" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Clear All Data</h4>
            <p>Delete all sessions, progress, and settings</p>
          </div>
          <button class="btn btn-error btn-sm" id="clear-data">Clear Data</button>
        </div>
      </div>

      <!-- Accessibility -->
      <div class="glass-card settings-section">
        <h2 class="settings-section__title">♿ Accessibility</h2>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Speech Difference Mode</h4>
            <p>Calibrate baselines for stuttering, lisps, or dysarthria</p>
          </div>
          <div class="toggle" id="toggle-speech-diff" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>Reduced Animations</h4>
            <p>Minimize visual animations</p>
          </div>
          <div class="toggle" id="toggle-reduce-motion" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="settings-row">
          <div class="settings-row__info">
            <h4>High Contrast</h4>
            <p>Increase color contrast for better visibility</p>
          </div>
          <div class="toggle" id="toggle-contrast" onclick="this.classList.toggle('active')"></div>
        </div>
      </div>

      <!-- Save -->
      <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:24px">
        <button class="btn btn-secondary">Reset Defaults</button>
        <button class="btn btn-primary" id="save-settings">💾 Save Settings</button>
      </div>
    </div>
  `;

  // Save handler
  document.getElementById('save-settings')?.addEventListener('click', () => {
    const name = document.getElementById('setting-name')?.value || 'Learner';
    const native = document.getElementById('setting-native')?.value || 'en-US';
    const target = document.getElementById('setting-target')?.value || 'en-US';
    const p = storage.getUserProfile();
    storage.saveUserProfile({ ...p, name, nativeLanguage: native, targetLanguage: target });
    
    // Show saved feedback
    const btn = document.getElementById('save-settings');
    btn.textContent = '✓ Saved!';
    btn.style.background = 'var(--success)';
    setTimeout(() => { btn.textContent = '💾 Save Settings'; btn.style.background = ''; }, 2000);
  });

  // Clear data
  document.getElementById('clear-data')?.addEventListener('click', () => {
    if (confirm('Are you sure? This will delete all your progress and session history.')) {
      localStorage.clear();
      location.reload();
    }
  });
}
