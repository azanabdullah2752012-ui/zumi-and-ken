import * as THREE from 'three';

/**
 * High-DPI painted eye texture for Ken (Original Baby Reconstruction).
 * Expressive, curious, mischievous glowing electric-violet feline eyes
 * with rich royal-violet → electric-violet → luminous lilac gradient,
 * vertical feline slit-oval pupil, and crisp starlight catchlight.
 */
export function createKenEyeTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clean softly shaded pale lavender-white sclera (keeps eyes bright & curious like a baby creature!)
  const scleraGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 50, w * 0.5, h * 0.5, 210);
  scleraGrad.addColorStop(0, '#F5F1FC');
  scleraGrad.addColorStop(0.62, '#DCD5EC');
  scleraGrad.addColorStop(1, '#584B70');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle top upper-lid ambient shadow
  const lidShadow = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.45);
  lidShadow.addColorStop(0, 'rgba(18, 12, 32, 0.52)');
  lidShadow.addColorStop(1, 'rgba(18, 12, 32, 0)');
  ctx.fillStyle = lidShadow;
  ctx.fillRect(0, h * 0.2, w, h * 0.26);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const irisR = 104;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.94, irisR * 0.96, 0, 0, Math.PI * 2);
  ctx.clip();

  // Electric-violet luminous iris gradient
  const irisGrad = ctx.createLinearGradient(cx, cy - irisR, cx, cy + irisR);
  irisGrad.addColorStop(0.0, '#1E0D4A');
  irisGrad.addColorStop(0.28, '#5822D1');
  irisGrad.addColorStop(0.62, '#9654FF');
  irisGrad.addColorStop(0.84, '#C89EFF');
  irisGrad.addColorStop(1.0, '#F0DFFF');
  ctx.fillStyle = irisGrad;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

  // Glowing lower crescent reflection
  const glow = ctx.createRadialGradient(cx, cy + irisR * 0.46, 5, cx, cy + irisR * 0.42, irisR * 0.68);
  glow.addColorStop(0, 'rgba(255, 245, 255, 0.92)');
  glow.addColorStop(0.45, 'rgba(195, 144, 255, 0.58)');
  glow.addColorStop(1, 'rgba(110, 50, 210, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.42, irisR * 0.68, irisR * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp radial iris fibres
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 226, 255, 0.18)' : 'rgba(20, 8, 46, 0.25)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.lineTo(cx + Math.cos(a) * irisR, cy + Math.sin(a) * irisR);
    ctx.stroke();
  }

  // Cute-sharp baby feline vertical-oval pupil
  ctx.fillStyle = '#090414';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 22, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark outer limbal ring
  ctx.strokeStyle = '#14092E';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.92, irisR * 0.94, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp bright catchlight + tiny secondary sparkle
  ctx.fillStyle = 'rgba(255, 252, 255, 0.95)';
  ctx.beginPath();
  ctx.ellipse(cx - 30, cy - 22, 14, 10, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(245, 232, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(cx + 26, cy + 32, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
