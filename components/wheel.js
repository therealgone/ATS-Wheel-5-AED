// Draws the red-and-gold wheel on a canvas. Segment 0 starts at the top (under the pointer).
const SEGMENTS = [
  { fill: '#9b1119', text: '#f6c453' },
  { fill: '#f6c453', text: '#6e0b12' },
  { fill: '#c41a22', text: '#fbe3a1' },
  { fill: '#6e0b12', text: '#f6c453' },
];
const FONT = '"Noto Sans Tamil", sans-serif';

export function drawWheel(cv, entries, logo) {
  const ctx = cv.getContext('2d');
  const size = cv.width, c = size / 2;
  const rimW = 22, R = c - rimW - 2;
  ctx.clearRect(0, 0, size, size);

  if (!entries.length) {
    ctx.fillStyle = '#6e0b12';
    ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3bfae'; ctx.font = `600 24px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Waiting for paid entries', c, c + 110);
  } else {
    const n = entries.length;
    const seg = (Math.PI * 2) / n;
    const fontSize = Math.max(9, Math.min(21, 300 / n + 8));
    const showText = n <= 160;
    entries.forEach((e, i) => {
      let style = SEGMENTS[i % SEGMENTS.length];
      if (i === n - 1 && i > 0 && i % SEGMENTS.length === 0) style = SEGMENTS[2]; // last ≠ first colour
      const start = -Math.PI / 2 + i * seg;
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.arc(c, c, R, start, start + seg);
      ctx.closePath();
      ctx.fillStyle = style.fill;
      ctx.fill();
      if (n <= 240) { ctx.strokeStyle = 'rgba(246,196,83,0.55)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      if (!showText) return;

      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(start + seg / 2);
      ctx.fillStyle = style.text;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const max = R - 20 - 82;
      let fs = fontSize;
      ctx.font = `700 ${fs}px ${FONT}`;
      const w = ctx.measureText(e.name).width;
      if (w > max) {
        fs = Math.max(fontSize * 0.6, (fontSize * max * 0.97) / w);
        ctx.font = `700 ${fs}px ${FONT}`;
      }
      let label = e.name;
      if (ctx.measureText(label).width > max) {
        while (label.length > 2 && ctx.measureText(label + '…').width > max) label = label.slice(0, -1);
        label += '…';
      }
      ctx.fillText(label, R - 20, 0);
      ctx.restore();
    });
  }

  // Gold rim with lights
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#fde7a6'); g.addColorStop(0.45, '#d99a1e'); g.addColorStop(1, '#fbd879');
  ctx.beginPath(); ctx.arc(c, c, R + rimW / 2, 0, Math.PI * 2);
  ctx.strokeStyle = g; ctx.lineWidth = rimW; ctx.stroke();
  ctx.beginPath(); ctx.arc(c, c, R + 1, 0, Math.PI * 2);
  ctx.strokeStyle = '#4d070b'; ctx.lineWidth = 2; ctx.stroke();
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    const x = c + Math.cos(a) * (R + rimW / 2), y = c + Math.sin(a) * (R + rimW / 2);
    // Marquee bulbs: warm glow, alternating bright and amber.
    ctx.save();
    ctx.shadowColor = 'rgba(255, 200, 80, 0.95)';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = k % 2 ? '#fff6c8' : '#ffc94d'; ctx.fill();
    ctx.restore();
  }

  // Hub with ATS logo
  const hubR = 62;
  ctx.beginPath(); ctx.arc(c, c, hubR + 6, 0, Math.PI * 2);
  ctx.fillStyle = '#4d070b'; ctx.fill();
  ctx.strokeStyle = '#f6c453'; ctx.lineWidth = 4; ctx.stroke();
  if (logo) ctx.drawImage(logo, c - hubR, c - hubR, hubR * 2, hubR * 2);
}
