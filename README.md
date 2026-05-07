# Orator — Speech Mastery Platform

**A language-agnostic speech mastery platform that bridges the gap between knowing a language and sounding like you belong in it.**

![Orator](https://img.shields.io/badge/Orator-Speech%20Mastery-7c3aed?style=for-the-badge&logo=microphone&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0.0-06b6d4?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-10b981?style=for-the-badge)

## 🎯 What is Orator?

Orator attacks the one layer of language that existing tools consistently under-serve: **the musicality of speech** — rhythm, phonetics, emotional delivery, and the prosodic contours that separate a fluent speaker from one who merely knows the words.

Unlike traditional language apps that focus on vocabulary and grammar, Orator uses **AI-powered acoustic analysis** to perfect pronunciation, rhythm, and emotional delivery — in any language on Earth.

## ✨ Core Features

### 🎵 Acoustic Engine
Real-time pitch (Hz), pause (ms), and prosody analysis using FFT-based signal processing via the Web Audio API.

### 🤖 AI Phonetic Coach
Color-coded, phoneme-level feedback (green/yellow/red) comparing your speech against native speaker baselines.

### 📊 Session Analytics
- **WPM** (Words Per Minute) tracking with optimal range detection
- **Filler word detection** — automatically flags "um", "uh", "like" across 7+ languages
- **Clarity Score** — how accurately STT can transcribe you
- **Pitch Variance** — monotone vs. expressive delivery

### 💡 Emotion & Intent Layer
Beyond accuracy — detects whether you sound confident, engaged, or robotic. Produces an **Emotional Authenticity Score (EAS)**.

### 🎯 Adaptive Learning Path
Spaced repetition applied to pronunciation. Your weak phonemes surface more frequently until mastered. Includes **minimal pair drills** and **L1 interference prediction**.

### 👥 Peer Practice Rooms
Live rooms organized by language, level, and domain. AI metrics + human feedback.

### 🎭 Contextual Script Engine
8 domains: Job interviews, presentations, medical, legal, academic, sales, public speaking, casual conversation.

### 🌍 Cultural Register Coach
5 registers (formal → casual). Code-switching scenarios. Cross-cultural pause norms.

### 📹 Multimodal Feedback
Opt-in camera tracking for lip position, jaw movement, and articulatory coaching.

### 📂 Professional Portfolio
Timestamped, AI-scored session records. Exportable PDF reports. Pronunciation certificates.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Vite + Vanilla JavaScript |
| **Audio** | Web Audio API (FFT, autocorrelation pitch detection) |
| **Speech** | Web Speech API (SpeechRecognition) |
| **Visualization** | HTML5 Canvas (waveforms, spectrum, charts) |
| **Storage** | LocalStorage + IndexedDB |
| **Styling** | Vanilla CSS with custom properties |
| **Fonts** | Inter, Outfit, JetBrains Mono (Google Fonts) |

## 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/your-username/orator.git

# Navigate to project
cd orator

# Install dependencies
npm install

# Start development server
npm run dev
```

Then open **http://localhost:5173** in Chrome or Edge (best Web Speech API support).

## 📁 Project Structure

```
src/
├── main.js                    # App entry point & router
├── styles/
│   ├── index.css              # Design system (tokens, reset, utilities)
│   └── pages.css              # Page & component styles
├── core/
│   ├── audio-engine.js        # Web Audio API (FFT, pitch, volume, pauses)
│   ├── speech-engine.js       # Web Speech API (STT, fillers, clarity)
│   └── metrics.js             # Session scoring & insights
├── features/
│   ├── adaptive-path.js       # Spaced repetition for phonemes
│   ├── emotion-layer.js       # Paralinguistic emotion analysis
│   ├── register-coach.js      # Cultural register & code-switching
│   └── multimodal.js          # Camera-based articulatory feedback
├── components/
│   ├── waveform.js            # Real-time waveform/spectrum canvas
│   ├── charts.js              # SVG ring charts, line & bar charts
│   └── navigation.js          # Sidebar navigation
├── pages/
│   ├── landing.js             # Hero landing page
│   ├── dashboard.js           # Main dashboard
│   ├── practice.js            # Practice session
│   ├── analytics.js           # Analytics & progress
│   ├── rooms.js               # Peer practice rooms
│   ├── portfolio.js           # Professional portfolio
│   └── settings.js            # Settings & preferences
├── data/
│   └── scripts.js             # Practice scripts, languages, achievements
└── utils/
    ├── router.js              # SPA hash router
    ├── storage.js             # LocalStorage wrapper
    └── helpers.js             # DOM & utility functions
```

## 🌐 Supported Languages

English (US/UK), Spanish, French, German, Italian, Portuguese, Hindi, Japanese, Chinese, Korean, Arabic, Russian, Dutch, Swedish, Turkish — with language-agnostic architecture supporting any language.

## 🔒 Privacy

- **On-device processing** by default — audio never leaves your browser
- No cloud dependencies for core functionality
- All data stored locally in your browser
- Camera access is opt-in only
- GDPR/COPPA compliant architecture

## 📄 License

MIT License — free for personal and commercial use.

---

**Orator** — *The gap between knowing a language and sounding like you belong in it.*
