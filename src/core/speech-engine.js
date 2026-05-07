// ============================================
// ORATOR — Speech Engine (Web Speech API)
// ============================================

export class SpeechEngine {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.transcript = '';
    this.words = [];
    this.interimText = '';
    this.startTime = null;
    this.wordTimestamps = [];
    this.listeners = {};
    this.language = 'en-US';

    // Filler words by language
    this.fillerPatterns = {
      'en': ['um', 'uh', 'ah', 'er', 'like', 'you know', 'basically', 'literally', 'actually', 'so', 'well', 'right', 'okay'],
      'es': ['eh', 'este', 'bueno', 'pues', 'o sea', 'tipo', 'como'],
      'fr': ['euh', 'ben', 'bah', 'genre', 'en fait', 'voilà', 'quoi'],
      'de': ['äh', 'ähm', 'also', 'halt', 'sozusagen', 'quasi'],
      'hi': ['matlab', 'wo', 'aur', 'toh', 'bas'],
      'ja': ['eto', 'ano', 'sono', 'maa'],
      'zh': ['nage', 'jiushi', 'ranhou']
    };
  }

  on(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }

  emit(event, data) {
    (this.listeners[event] || []).forEach(fn => fn(data));
  }

  setLanguage(lang) {
    this.language = lang;
  }

  isSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  start() {
    if (!this.isSupported()) {
      this.emit('error', { message: 'Speech recognition not supported in this browser' });
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.language;
    this.recognition.maxAlternatives = 1;

    this.transcript = '';
    this.words = [];
    this.interimText = '';
    this.startTime = Date.now();
    this.wordTimestamps = [];

    this.recognition.onresult = (event) => {
      let final = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim = result[0].transcript;
        }
      }

      if (final) {
        this.transcript += final;
        const newWords = final.trim().split(/\s+/).filter(w => w.length > 0);
        const now = Date.now();
        newWords.forEach(w => {
          this.words.push(w.toLowerCase());
          this.wordTimestamps.push(now);
        });
        this.emit('result', {
          text: final,
          words: newWords,
          fullTranscript: this.transcript,
          confidence: event.results[event.results.length - 1][0].confidence || 0.9
        });
      }

      if (interim !== this.interimText) {
        this.interimText = interim;
        this.emit('interim', { text: interim });
      }
    };

    this.recognition.onerror = (event) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        this.emit('error', { message: event.error });
      }
    };

    this.recognition.onend = () => {
      if (this.isListening) {
        // Auto-restart to keep continuous
        try { this.recognition.start(); } catch (e) { /* ignore */ }
      }
    };

    try {
      this.recognition.start();
      this.isListening = true;
      this.emit('started');
      return true;
    } catch (e) {
      this.emit('error', { message: e.message });
      return false;
    }
  }

  stop() {
    this.isListening = false;
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
    this.emit('stopped', this.getSessionData());
  }

  getSessionData() {
    const elapsed = (Date.now() - (this.startTime || Date.now())) / 1000;
    const langKey = this.language.split('-')[0];
    const fillers = this.fillerPatterns[langKey] || this.fillerPatterns['en'];
    const fillerWords = this.words.filter(w => fillers.includes(w));
    const wpm = elapsed > 0 ? Math.round((this.words.length / elapsed) * 60) : 0;

    return {
      transcript: this.transcript.trim(),
      words: this.words,
      wordCount: this.words.length,
      wpm,
      duration: elapsed,
      fillerCount: fillerWords.length,
      fillerWords,
      fillerRate: this.words.length > 0 ? (fillerWords.length / this.words.length * 100).toFixed(1) : 0,
      timestamps: this.wordTimestamps
    };
  }

  getWPM() {
    const elapsed = (Date.now() - (this.startTime || Date.now())) / 1000;
    return elapsed > 2 ? Math.round((this.words.length / elapsed) * 60) : 0;
  }

  getFillerCount() {
    const langKey = this.language.split('-')[0];
    const fillers = this.fillerPatterns[langKey] || this.fillerPatterns['en'];
    return this.words.filter(w => fillers.includes(w)).length;
  }

  getClarityScore(targetText) {
    if (!targetText || !this.transcript) return 0;
    const targetWords = targetText.toLowerCase().trim().split(/\s+/);
    const spokenWords = this.transcript.toLowerCase().trim().split(/\s+/);
    if (targetWords.length === 0) return 0;

    let matches = 0;
    const maxLen = Math.max(targetWords.length, spokenWords.length);
    for (let i = 0; i < Math.min(targetWords.length, spokenWords.length); i++) {
      if (targetWords[i] === spokenWords[i]) matches++;
      else if (this.levenshtein(targetWords[i], spokenWords[i]) <= 2) matches += 0.5;
    }
    return Math.round((matches / maxLen) * 100);
  }

  levenshtein(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        const cost = b[i-1] === a[j-1] ? 0 : 1;
        matrix[i][j] = Math.min(matrix[i-1][j] + 1, matrix[i][j-1] + 1, matrix[i-1][j-1] + cost);
      }
    }
    return matrix[b.length][a.length];
  }
}
