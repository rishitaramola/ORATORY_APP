// ============================================
// ORATOR — Charts Component (SVG-based)
// ============================================

export class ChartRenderer {
  static ringChart(container, value, max = 100, options = {}) {
    const size = options.size || 120;
    const stroke = options.stroke || 8;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const pct = Math.min(value / max, 1);
    const offset = circ * (1 - pct);
    const color1 = options.color || '#7c3aed';
    const color2 = options.colorEnd || '#06b6d4';

    container.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
        <defs>
          <linearGradient id="ring-${Date.now()}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${color1}"/>
            <stop offset="100%" stop-color="${color2}"/>
          </linearGradient>
        </defs>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none"
          stroke="rgba(255,255,255,0.05)" stroke-width="${stroke}"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none"
          stroke="url(#ring-${Date.now()})" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"
          style="transition: stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)">
          <animate attributeName="stroke-dashoffset" from="${circ}" to="${offset}"
            dur="1.5s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1"/>
        </circle>
      </svg>
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <span style="font-family:var(--font-heading);font-size:${size/4}px;font-weight:800">${Math.round(value)}</span>
        ${options.label ? `<span style="font-size:11px;color:var(--text-tertiary);margin-top:2px">${options.label}</span>` : ''}
      </div>`;
    container.style.position = 'relative';
    container.style.width = size + 'px';
    container.style.height = size + 'px';
  }

  static lineChart(canvas, data, options = {}) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = (options.height || 200) * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = (options.height || 200) + 'px';
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = options.height || 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 50 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    if (!data || data.length === 0) return;

    const values = data.map(d => d.value);
    const maxVal = options.maxY || Math.max(...values) * 1.1 || 100;
    const minVal = options.minY !== undefined ? options.minY : Math.min(0, ...values);

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      const val = Math.round(maxVal - (maxVal - minVal) * (i / 4));
      ctx.fillStyle = 'var(--text-muted)';
      ctx.font = '11px Inter';
      ctx.textAlign = 'right';
      ctx.fillText(val, padding.left - 8, y + 4);
    }

    // Data line
    const gradient = ctx.createLinearGradient(padding.left, 0, w - padding.right, 0);
    gradient.addColorStop(0, options.color || '#7c3aed');
    gradient.addColorStop(1, options.colorEnd || '#06b6d4');

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();

    const points = data.map((d, i) => ({
      x: padding.left + (i / Math.max(data.length - 1, 1)) * chartW,
      y: padding.top + (1 - (d.value - minVal) / (maxVal - minVal)) * chartH
    }));

    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = points[i - 1];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
      }
    });
    ctx.stroke();

    // Fill area under
    const fillGrad = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
    fillGrad.addColorStop(0, (options.color || '#7c3aed') + '30');
    fillGrad.addColorStop(1, 'transparent');
    ctx.lineTo(points[points.length - 1].x, h - padding.bottom);
    ctx.lineTo(points[0].x, h - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Data points
    points.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = i === points.length - 1 ? '#fff' : (options.color || '#7c3aed');
      ctx.fill();
    });

    // Labels
    if (data[0]?.label) {
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      const step = Math.max(1, Math.floor(data.length / 7));
      data.forEach((d, i) => {
        if (i % step === 0 || i === data.length - 1) {
          ctx.fillText(d.label, points[i].x, h - 8);
        }
      });
    }
  }

  static barChart(canvas, data, options = {}) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = (options.height || 200) * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = (options.height || 200) + 'px';
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = options.height || 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 50 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    if (!data || data.length === 0) return;

    const maxVal = Math.max(...data.map(d => d.value)) * 1.1 || 10;
    ctx.clearRect(0, 0, w, h);

    const barWidth = Math.min(40, (chartW / data.length) * 0.6);
    const gap = (chartW - barWidth * data.length) / (data.length + 1);

    data.forEach((d, i) => {
      const x = padding.left + gap + i * (barWidth + gap);
      const barH = (d.value / maxVal) * chartH;
      const y = padding.top + chartH - barH;

      const grad = ctx.createLinearGradient(x, y + barH, x, y);
      grad.addColorStop(0, d.color || options.color || '#7c3aed');
      grad.addColorStop(1, d.colorEnd || options.colorEnd || '#06b6d4');

      ctx.fillStyle = grad;
      // Rounded top
      const r = Math.min(barWidth / 2, 6);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barWidth - r, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
      ctx.lineTo(x + barWidth, padding.top + chartH);
      ctx.lineTo(x, padding.top + chartH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.fill();

      // Label
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(d.label || '', x + barWidth / 2, h - 8);

      // Value on top
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px JetBrains Mono';
      ctx.fillText(d.value, x + barWidth / 2, y - 6);
    });
  }
}
