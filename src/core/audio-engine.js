// ============================================
// ORATOR — Audio Engine (Web Audio API)
// ============================================

export class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.microphone = null;
    this.stream = null;
    this.isActive = false;
    this.timeData = null;
    this.freqData = null;
    this.fftSize = 2048;
    this.pitchHistory = [];
    this.volumeHistory = [];
    this.pauseStart = null;
    this.pauses = [];
    this.silenceThreshold = 0.015;
    this.listeners = {};
  }

  on(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }

  emit(event, data) {
    (this.listeners[event] || []).forEach(fn => fn(data));
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = this.fftSize;
      this.analyser.smoothingTimeConstant = 0.8;
      this.microphone = this.audioContext.createMediaStreamSource(this.stream);
      this.microphone.connect(this.analyser);
      this.timeData = new Uint8Array(this.analyser.fftSize);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.isActive = true;
      this.pitchHistory = [];
      this.volumeHistory = [];
      this.pauses = [];
      this.pauseStart = null;
      this.analyze();
      this.emit('started');
      return true;
    } catch (err) {
      console.error('Mic access denied:', err);
      this.emit('error', err);
      return false;
    }
  }

  stop() {
    this.isActive = false;
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {});
    }
    this.emit('stopped', {
      pitchHistory: this.pitchHistory,
      volumeHistory: this.volumeHistory,
      pauses: this.pauses
    });
  }

  analyze() {
    if (!this.isActive) return;
    this.analyser.getByteTimeDomainData(this.timeData);
    this.analyser.getByteFrequencyData(this.freqData);

    const volume = this.getRMS();
    const pitch = this.detectPitch();

    this.volumeHistory.push(volume);
    if (pitch > 0) this.pitchHistory.push(pitch);

    // Pause detection
    if (volume < this.silenceThreshold) {
      if (!this.pauseStart) this.pauseStart = performance.now();
    } else {
      if (this.pauseStart) {
        const duration = performance.now() - this.pauseStart;
        if (duration > 300) this.pauses.push(duration);
        this.pauseStart = null;
      }
    }

    this.emit('data', {
      timeData: this.timeData,
      freqData: this.freqData,
      volume,
      pitch,
      isSilent: volume < this.silenceThreshold
    });

    requestAnimationFrame(() => this.analyze());
  }

  getRMS() {
    let sum = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const v = (this.timeData[i] - 128) / 128;
      sum += v * v;
    }
    return Math.sqrt(sum / this.timeData.length);
  }

  detectPitch() {
    // Autocorrelation pitch detection
    const buf = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(buf);

    let rms = 0;
    for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / buf.length);
    if (rms < 0.01) return -1;

    const SIZE = buf.length;
    const corr = new Float32Array(SIZE);
    for (let i = 0; i < SIZE; i++) {
      for (let j = 0; j < SIZE - i; j++) {
        corr[i] += buf[j] * buf[j + i];
      }
    }

    let d = 0;
    while (corr[d] > corr[d + 1] && d < SIZE) d++;

    let maxVal = -1, maxPos = -1;
    for (let i = d; i < SIZE; i++) {
      if (corr[i] > maxVal) { maxVal = corr[i]; maxPos = i; }
    }

    if (maxPos <= 0) return -1;
    const T0 = maxPos;
    const freq = this.audioContext.sampleRate / T0;
    return (freq > 50 && freq < 1500) ? freq : -1;
  }

  getAveragePitch() {
    if (this.pitchHistory.length === 0) return 0;
    return this.pitchHistory.reduce((a, b) => a + b, 0) / this.pitchHistory.length;
  }

  getPitchVariance() {
    const avg = this.getAveragePitch();
    if (this.pitchHistory.length < 2) return 0;
    const variance = this.pitchHistory.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / this.pitchHistory.length;
    return Math.sqrt(variance);
  }

  getAverageVolume() {
    if (this.volumeHistory.length === 0) return 0;
    return this.volumeHistory.reduce((a, b) => a + b, 0) / this.volumeHistory.length;
  }

  getTotalPauseDuration() {
    return this.pauses.reduce((a, b) => a + b, 0);
  }
}
