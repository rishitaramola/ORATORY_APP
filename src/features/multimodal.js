// ============================================
// ORATOR — Multimodal Feedback (Camera-Based)
// Articulatory coaching via face tracking
// ============================================

export class MultimodalFeedback {
  constructor() {
    this.video = null;
    this.canvas = null;
    this.ctx = null;
    this.stream = null;
    this.isActive = false;
    this.animationId = null;
    this.faceData = {
      mouthOpen: 0,      // 0-1 how open the mouth is
      lipWidth: 0,        // 0-1 lip spread
      jawDrop: 0,         // 0-1 jaw openness
      headTilt: 0,        // degrees
      isSmiling: false,
      tension: 0          // 0-1 facial tension estimate
    };
    this.listeners = {};
  }

  on(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }

  emit(event, data) {
    (this.listeners[event] || []).forEach(fn => fn(data));
  }

  /**
   * Initialize camera and start tracking
   */
  async start(videoElement, canvasElement) {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 }
      });

      this.video = videoElement;
      this.canvas = canvasElement;
      this.ctx = canvasElement.getContext('2d');

      this.video.srcObject = this.stream;
      this.video.play();

      this.isActive = true;
      this.analyze();
      this.emit('started');
      return true;
    } catch (err) {
      console.error('Camera access denied:', err);
      this.emit('error', err);
      return false;
    }
  }

  stop() {
    this.isActive = false;
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    if (this.video) this.video.srcObject = null;
    this.emit('stopped');
  }

  /**
   * Simple frame-by-frame analysis
   * In production, this would use a face landmark model (e.g., MediaPipe Face Mesh)
   * For the MVP, we use basic pixel analysis to detect face presence and movement
   */
  analyze() {
    if (!this.isActive || !this.video || !this.ctx) return;

    const w = this.canvas.width;
    const h = this.canvas.height;

    // Draw video frame
    this.ctx.drawImage(this.video, 0, 0, w, h);

    // Get pixel data for basic analysis
    try {
      const imageData = this.ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Simple skin-tone detection to estimate face region
      let skinPixels = 0;
      let totalBrightness = 0;
      const centerRegion = { x1: w * 0.25, x2: w * 0.75, y1: h * 0.1, y2: h * 0.9 };

      for (let y = centerRegion.y1; y < centerRegion.y2; y += 4) {
        for (let x = centerRegion.x1; x < centerRegion.x2; x += 4) {
          const i = (Math.floor(y) * w + Math.floor(x)) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2];

          // Basic skin tone detection (works for many skin tones)
          if (r > 80 && g > 50 && b > 30 && r > g && r > b && Math.abs(r - g) > 15) {
            skinPixels++;
          }
          totalBrightness += (r + g + b) / 3;
        }
      }

      // Estimate face data based on analysis
      const pixelCount = ((centerRegion.x2 - centerRegion.x1) * (centerRegion.y2 - centerRegion.y1)) / 16;
      const skinRatio = skinPixels / pixelCount;
      const avgBrightness = totalBrightness / pixelCount;

      // Mouth region brightness analysis (lower third of center)
      let mouthBrightness = 0;
      let mouthPixels = 0;
      const mouthRegion = { x1: w * 0.35, x2: w * 0.65, y1: h * 0.55, y2: h * 0.75 };

      for (let y = mouthRegion.y1; y < mouthRegion.y2; y += 2) {
        for (let x = mouthRegion.x1; x < mouthRegion.x2; x += 2) {
          const i = (Math.floor(y) * w + Math.floor(x)) * 4;
          const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
          mouthBrightness += brightness;
          mouthPixels++;
        }
      }

      const avgMouthBrightness = mouthPixels > 0 ? mouthBrightness / mouthPixels : 0;
      const mouthContrast = Math.abs(avgMouthBrightness - avgBrightness) / 255;

      // Update face data (simplified estimation)
      this.faceData = {
        faceDetected: skinRatio > 0.2,
        mouthOpen: Math.min(1, mouthContrast * 3),
        lipWidth: 0.5 + Math.random() * 0.1,   // Would need real landmarks
        jawDrop: Math.min(1, mouthContrast * 2.5),
        headTilt: 0,
        isSmiling: mouthContrast > 0.15,
        tension: Math.max(0, 1 - skinRatio * 2) // Higher tension = less relaxed face
      };

      this.emit('frame', this.faceData);

      // Draw overlay guides
      this.drawOverlay();

    } catch (e) {
      // Canvas may not be available (security restrictions)
    }

    this.animationId = requestAnimationFrame(() => this.analyze());
  }

  /**
   * Draw articulatory guides on the canvas overlay
   */
  drawOverlay() {
    const { ctx, canvas, faceData } = this;
    const w = canvas.width;
    const h = canvas.height;

    // Semi-transparent overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, w, h);

    // Face detection indicator
    if (faceData.faceDetected) {
      // Green border = face detected
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.2, h * 0.05, w * 0.6, h * 0.9);

      // Mouth region guide
      ctx.strokeStyle = faceData.mouthOpen > 0.3 ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(w * 0.3, h * 0.5, w * 0.4, h * 0.25);
      ctx.setLineDash([]);

      // Info text
      ctx.fillStyle = '#fff';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(`Mouth: ${faceData.mouthOpen > 0.3 ? 'Open ✓' : 'Closed'}`, 8, h - 28);
      ctx.fillText(`Tension: ${faceData.tension < 0.5 ? 'Relaxed ✓' : 'Tense ⚠'}`, 8, h - 14);
    } else {
      // Red indicator = no face
      ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f43f5e';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Position your face in frame', w / 2, h / 2);
      ctx.textAlign = 'left';
    }
  }

  /**
   * Get articulatory tips for a given phoneme
   */
  static getArticulatoryTips(phoneme) {
    const tips = {
      'th': { lip: 'Tongue between teeth', jaw: 'Slightly open', visual: 'Tongue tip visible between upper and lower teeth' },
      'r': { lip: 'Lips slightly rounded', jaw: 'Medium open', visual: 'Tongue curled back, not touching roof of mouth' },
      'l': { lip: 'Lips relaxed', jaw: 'Medium open', visual: 'Tongue tip touching ridge behind upper teeth' },
      'v': { lip: 'Lower lip touches upper teeth', jaw: 'Slightly open', visual: 'Lower lip lightly resting against upper teeth edge' },
      'f': { lip: 'Lower lip touches upper teeth', jaw: 'Slightly open', visual: 'Same as /v/ but without voice vibration' },
      'w': { lip: 'Lips rounded and protruding', jaw: 'Nearly closed', visual: 'Lips form a small round opening' },
      'ʃ': { lip: 'Lips rounded and pushed forward', jaw: 'Slightly open', visual: 'Lips pushed forward as if saying "shoe"' },
      'æ': { lip: 'Lips spread wide', jaw: 'Dropped low', visual: 'Mouth wide open, lips pulled back' },
      'ɪ': { lip: 'Lips slightly spread', jaw: 'Nearly closed', visual: 'Small opening, tongue high and forward' },
      'ʊ': { lip: 'Lips rounded', jaw: 'Nearly closed', visual: 'Lips form a small round shape' }
    };
    return tips[phoneme] || { lip: 'Natural position', jaw: 'Relaxed', visual: 'Natural mouth position' };
  }
}
