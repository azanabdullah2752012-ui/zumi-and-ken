import * as THREE from 'three';

/**
 * High-DPI spherical feline iris texture for Ken.
 * Built for solid 3D eyeballs + fitted sleek obsidian eyelid shells:
 *  - Soft cool-lavender-tinted sclera (never stark white against obsidian fur!)
 *  - Deep royal-violet -> glowing electric-violet -> orchid lower crescent iris
 *  - Crisp unbroken vertical-oval feline slit pupil
 *  - Subtle baked specular catchlights for clean Side & 3/4 views
 */
export function createKenV1IrisTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const cx = w * 0.5;
  const cy = h * 0.5;

  // Soft cool-ivory-lavender sclera with gentle orbital edge shading
  const sclera = ctx.createRadialGradient(cx, cy, 85, cx, cy, 240);
  sclera.addColorStop(0, '#F1ECFA');
  sclera.addColorStop(0.58, '#CFC4E3');
  sclera.addColorStop(0.88, '#665780');
  sclera.addColorStop(1, '#261D38');
  ctx.fillStyle = sclera;
  ctx.fillRect(0, 0, w, h);

  // Subtle upper-lid cast shadow across top of eye
  const lidShade = ctx.createLinearGradient(0, h * 0.20, 0, h * 0.48);
  lidShade.addColorStop(0, 'rgba(14, 8, 28, 0.72)');
  lidShade.addColorStop(1, 'rgba(14, 8, 28, 0)');
  ctx.fillStyle = lidShade;
  ctx.fillRect(0, h * 0.16, w, h * 0.34);

  const irisR = 112;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, irisR * 0.94, irisR * 0.98, 0, 0, Math.PI * 2);
  ctx.clip();

  // Deep royal violet -> bright electric violet -> luminous orchid crescent
  const irisGrad = ctx.createLinearGradient(cx, cy - irisR, cx, cy + irisR);
  irisGrad.addColorStop(0.0, '#1A0B3B');
  irisGrad.addColorStop(0.24, '#4C1DB0');
  irisGrad.addColorStop(0.55, '#8A48FF');
  irisGrad.addColorStop(0.82, '#C28EFF');
  irisGrad.addColorStop(1.0, '#F0DDFF');
  ctx.fillStyle = irisGrad;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

  // Luminous lower arc glow
  const lowerGlow = ctx.createRadialGradient(
    cx,
    cy + irisR * 0.48,
    8,
    cx,
    cy + irisR * 0.44,
    irisR * 0.68
  );
  lowerGlow.addColorStop(0, 'rgba(252, 240, 255, 0.92)');
  lowerGlow.addColorStop(0.45, 'rgba(196, 142, 255, 0.52)');
  lowerGlow.addColorStop(1, 'rgba(110, 50, 220, 0)');
  ctx.fillStyle = lowerGlow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.44, irisR * 0.68, irisR * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate radial silk iris fibers
  for (let i = 0; i < 68; i++) {
    const a = (i / 68) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 228, 255, 0.18)' : 'rgba(18, 8, 42, 0.28)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 24, cy + 4 + Math.sin(a) * 24);
    ctx.lineTo(cx + Math.cos(a) * irisR, cy + 4 + Math.sin(a) * irisR);
    ctx.stroke();
  }

  // Clean unbroken dark focused feline vertical-oval pupil
  ctx.fillStyle = '#080412';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 22, 60, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft dark upper-lid shadow on top iris
  const topIrisShade = ctx.createLinearGradient(0, cy - irisR, 0, cy - 8);
  topIrisShade.addColorStop(0, 'rgba(12, 6, 28, 0.65)');
  topIrisShade.addColorStop(1, 'rgba(12, 6, 28, 0)');
  ctx.fillStyle = topIrisShade;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR);

  // Dark indigo outer limbal ring
  ctx.strokeStyle = '#120829';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, irisR * 0.92, irisR * 0.96, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp off-pupil catchlights baked cleanly into texture
  ctx.fillStyle = 'rgba(255, 253, 255, 0.96)';
  ctx.beginPath();
  ctx.ellipse(cx - 52, cy - 30, 12, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 232, 255, 0.86)';
  ctx.beginPath();
  ctx.arc(cx + 44, cy + 38, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
