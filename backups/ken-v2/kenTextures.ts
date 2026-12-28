import * as THREE from 'three';

/**
 * High-DPI painted feline eye texture for redesigned Ken (v2).
 * Clean, intelligent, calm electric-violet irises with refined dark vertical slit-oval
 * pupils, clear luminous depth, and subtle cool charcoal-lavender sclera shading.
 */
export function createKenEyeTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Soft shadowed slate-lavender sclera (gives calm realistic depth)
  const scleraGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 48, w * 0.5, h * 0.5, 210);
  scleraGrad.addColorStop(0, '#E4DFF0');
  scleraGrad.addColorStop(0.58, '#BDB5D1');
  scleraGrad.addColorStop(1, '#3B324C');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, w, h);

  // Gentle upper lid shadow across top of eye
  const lidShadow = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.46);
  lidShadow.addColorStop(0, 'rgba(18, 12, 30, 0.58)');
  lidShadow.addColorStop(1, 'rgba(18, 12, 30, 0)');
  ctx.fillStyle = lidShadow;
  ctx.fillRect(0, h * 0.2, w, h * 0.28);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const irisR = 96;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.94, irisR * 0.88, 0, 0, Math.PI * 2);
  ctx.clip();

  // Deep royal violet top -> vibrant electric violet mid -> luminous orchid crescent bottom
  const irisGrad = ctx.createLinearGradient(cx, cy - irisR, cx, cy + irisR);
  irisGrad.addColorStop(0.0, '#1E0E45');
  irisGrad.addColorStop(0.28, '#4F24B8');
  irisGrad.addColorStop(0.60, '#8A4FFF');
  irisGrad.addColorStop(0.84, '#BC92FF');
  irisGrad.addColorStop(1.0, '#EAD8FF');
  ctx.fillStyle = irisGrad;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

  // Luminous bottom crescent glow inside iris
  const glow = ctx.createRadialGradient(cx, cy + irisR * 0.45, 4, cx, cy + irisR * 0.42, irisR * 0.65);
  glow.addColorStop(0, 'rgba(255, 244, 255, 0.90)');
  glow.addColorStop(0.45, 'rgba(185, 134, 255, 0.55)');
  glow.addColorStop(1, 'rgba(100, 48, 200, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.42, irisR * 0.65, irisR * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fine radial iris fibres
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(240, 224, 255, 0.16)' : 'rgba(20, 8, 46, 0.25)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.lineTo(cx + Math.cos(a) * irisR, cy + Math.sin(a) * irisR);
    ctx.stroke();
  }

  // Sharp confident feline vertical-oval pupil
  ctx.fillStyle = '#090512';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 18, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle dark outer limbal ring
  ctx.strokeStyle = '#150B2E';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.92, irisR * 0.86, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp subtle catchlight
  ctx.fillStyle = 'rgba(255, 250, 255, 0.92)';
  ctx.beginPath();
  ctx.ellipse(cx - 28, cy - 20, 12, 8, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
