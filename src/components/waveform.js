// ============================================
// ORATOR — Waveform Visualizer Component
// ============================================

export class WaveformVisualizer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = {
      color: options.color || '#7c3aed',
      colorEnd: options.colorEnd || '#06b6d4',
      lineWidth: options.lineWidth || 2,
      mirror: options.mirror !== undefined ? options.mirror : true,
      glow: options.glow !== undefined ? options.glow : true,
      style: options.style || 'wave', // 'wave', 'bars', 'circle'
      ...options
    };
    this.animationId = null;
    this.idlePhase = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.ctx.scale(dpr, dpr);
    this.width = rect.width;
    this.height = rect.height;
  }

  drawWave(timeData) {
    const { ctx, width, height, options } = this;
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, options.color);
    gradient.addColorStop(1, options.colorEnd);

    if (options.glow) {
      ctx.shadowColor = options.color;
      ctx.shadowBlur = 15;
    }

    ctx.lineWidth = options.lineWidth;
    ctx.strokeStyle = gradient;
    ctx.beginPath();

    const sliceWidth = width / timeData.length;
    let x = 0;
    const centerY = height / 2;

    for (let i = 0; i < timeData.length; i++) {
      const v = (timeData[i] - 128) / 128;
      const y = centerY + v * centerY * 0.9;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }

    ctx.stroke();

    // Mirror
    if (options.mirror) {
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      x = 0;
      for (let i = 0; i < timeData.length; i++) {
        const v = (timeData[i] - 128) / 128;
        const y = centerY - v * centerY * 0.9;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.shadowBlur = 0;

    // Center line
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
  }

  drawBars(freqData) {
    const { ctx, width, height, options } = this;
    ctx.clearRect(0, 0, width, height);

    const barCount = 64;
    const barWidth = (width / barCount) - 2;
    const step = Math.floor(freqData.length / barCount);

    const gradient = ctx.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, options.color);
    gradient.addColorStop(1, options.colorEnd);

    for (let i = 0; i < barCount; i++) {
      const val = freqData[i * step] / 255;
      const barH = val * height * 0.85;
      const x = i * (barWidth + 2);

      ctx.fillStyle = gradient;
      ctx.globalAlpha = 0.6 + val * 0.4;

      // Rounded bars
      const radius = barWidth / 2;
      const y = height - barH;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + barWidth - radius, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
      ctx.lineTo(x + barWidth, height);
      ctx.lineTo(x, height);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.fill();

      // Glow
      if (options.glow && val > 0.5) {
        ctx.shadowColor = options.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;
  }

  drawIdle() {
    const { ctx, width, height, options } = this;
    ctx.clearRect(0, 0, width, height);

    this.idlePhase += 0.02;
    const centerY = height / 2;

    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, options.color);
    gradient.addColorStop(1, options.colorEnd);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.4;

    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath();
      const amplitude = 8 + wave * 4;
      const frequency = 0.008 + wave * 0.003;
      const phase = this.idlePhase + wave * 0.5;

      for (let x = 0; x < width; x++) {
        const y = centerY + Math.sin(x * frequency + phase) * amplitude * Math.sin(x * 0.003 + this.idlePhase * 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.globalAlpha = 1;

    // Center line
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
  }

  startIdle() {
    const animate = () => {
      this.drawIdle();
      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }

  stopIdle() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }
}
