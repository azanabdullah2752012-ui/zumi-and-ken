import * as THREE from 'three';

/**
 * High-DPI feline eye texture for Ken (Facial Features V1).
 * Deep royal violet iris with restrained, controlled electric-violet glow,
 * sharp dark vertical-oval pupil, subtle fine radial iris fibers,
 * clean slightly shaded sclera, and crisp specular highlights.
 */
export function createKenV1IrisTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clean natural sclera with subtle warm-cool shadow toward outer rim
  const sclera = ctx.createRadialGradient(w * 0.5, h * 0.5, 48, w * 0.5, h * 0.5, 220);
  sclera.addColorStop(0, '#F4F1FA');
  sclera.addColorStop(0.60, '#DED9EC');
  sclera.addColorStop(1, '#847C96');
  ctx.fillStyle = sclera;
  ctx.fillRect(0, 0, w, h);

  // Gentle upper-eyelid ambient shadow for depth
  const lidShade = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.45);
  lidShade.addColorStop(0, 'rgba(20, 14, 34, 0.48)');
  lidShade.addColorStop(1, 'rgba(20, 14, 34, 0)');
  ctx.fillStyle = lidShade;
  ctx.fillRect(0, h * 0.2, w, h * 0.26);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const irisR = 102;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.94, irisR * 0.94, 0, 0, Math.PI * 2);
  ctx.clip();

  // Deep violet upper iris -> controlled vibrant electric-violet mid -> luminous lower arc
  const irisGrad = ctx.createLinearGradient(cx, cy - irisR, cx, cy + irisR);
  irisGrad.addColorStop(0.0, '#1D0F3F');
  irisGrad.addColorStop(0.28, '#4C24A8');
  irisGrad.addColorStop(0.60, '#854BF2');
  irisGrad.addColorStop(0.84, '#B78CF8');
  irisGrad.addColorStop(1.0, '#E8D5FF');
  ctx.fillStyle = irisGrad;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

  // Subtle inner lower crescent luminosity
  const glow = ctx.createRadialGradient(cx, cy + irisR * 0.46, 5, cx, cy + irisR * 0.42, irisR * 0.65);
  glow.addColorStop(0, 'rgba(248, 236, 255, 0.85)');
  glow.addColorStop(0.45, 'rgba(182, 132, 250, 0.48)');
  glow.addColorStop(1, 'rgba(100, 48, 200, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.42, irisR * 0.65, irisR * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fine radial iris fibres for organic jewelled depth
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(238, 222, 255, 0.16)' : 'rgba(20, 10, 44, 0.24)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.lineTo(cx + Math.cos(a) * irisR, cy + Math.sin(a) * irisR);
    ctx.stroke();
  }

  // Dark feline vertical-oval pupil (alert, curious baby proportion)
  ctx.fillStyle = '#0A0614';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 22, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp dark violet outer limbal ring
  ctx.strokeStyle = '#160C30';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.92, irisR * 0.92, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle primary & secondary painted highlight glints
  ctx.fillStyle = 'rgba(255, 252, 255, 0.94)';
  ctx.beginPath();
  ctx.ellipse(cx - 29, cy - 22, 13, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 232, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(cx + 26, cy + 30, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
