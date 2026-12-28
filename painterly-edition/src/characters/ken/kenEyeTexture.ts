import * as THREE from 'three';

/**
 * Fresh high-DPI eye texture for Ken's reconstructed baby void-born feline eyes.
 * Narrower almond character than Zumi, electric-violet luminous iris,
 * dark vertical-oval pupil, pale lavender-white sclera, crisp starlight catchlight.
 */
export function createFreshKenEyeTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sclera = ctx.createRadialGradient(w * 0.5, h * 0.5, 48, w * 0.5, h * 0.5, 210);
  sclera.addColorStop(0, '#F5F2FC');
  sclera.addColorStop(0.62, '#DBD3EB');
  sclera.addColorStop(1, '#54476C');
  ctx.fillStyle = sclera;
  ctx.fillRect(0, 0, w, h);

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

  const iris = ctx.createLinearGradient(cx, cy - irisR, cx, cy + irisR);
  iris.addColorStop(0.0, '#1D0C48');
  iris.addColorStop(0.28, '#5B22D6');
  iris.addColorStop(0.62, '#9A57FF');
  iris.addColorStop(0.84, '#CC9FFF');
  iris.addColorStop(1.0, '#F2E2FF');
  ctx.fillStyle = iris;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

  const glow = ctx.createRadialGradient(cx, cy + irisR * 0.46, 5, cx, cy + irisR * 0.42, irisR * 0.68);
  glow.addColorStop(0, 'rgba(255, 246, 255, 0.92)');
  glow.addColorStop(0.45, 'rgba(196, 144, 255, 0.56)');
  glow.addColorStop(1, 'rgba(110, 50, 210, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.42, irisR * 0.68, irisR * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 226, 255, 0.18)' : 'rgba(20, 8, 46, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.lineTo(cx + Math.cos(a) * irisR, cy + Math.sin(a) * irisR);
    ctx.stroke();
  }

  ctx.fillStyle = '#090414';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 21, 55, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#14092E';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.92, irisR * 0.94, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 252, 255, 0.96)';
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
