import * as THREE from 'three';

/**
 * High-DPI painted glowing electric-violet feline eye texture for Ken.
 * Narrower, sharper, intensely luminous than Zumi's round violet eyes,
 * featuring deep void-indigo outer sclera shading, electric-violet iris,
 * sharp vertical slit-oval pupil, and crisp celestial catchlights.
 */
export function createKenEyeTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Shadowed dusky-lavender sclera (gives mysterious void-angel intensity)
  const scleraGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 42, w * 0.5, h * 0.5, 210);
  scleraGrad.addColorStop(0, '#1B1130');
  scleraGrad.addColorStop(0.65, '#140C24');
  scleraGrad.addColorStop(1, '#0C0717');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const irisW = 92;
  const irisH = 74;

  // Soft outer electric-violet aura glow bleeding subtly around the iris
  const aura = ctx.createRadialGradient(cx, cy, irisH * 0.5, cx, cy, irisW * 1.45);
  aura.addColorStop(0, 'rgba(154, 92, 255, 0.55)');
  aura.addColorStop(1, 'rgba(154, 92, 255, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(cx - 180, cy - 160, 360, 320);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisW, irisH, 0, 0, Math.PI * 2);
  ctx.clip();

  // Electric violet iris gradient: deep indigo top -> radiant violet -> luminous lavender bottom
  const irisGrad = ctx.createLinearGradient(cx, cy - irisH, cx, cy + irisH);
  irisGrad.addColorStop(0.0, '#2B115E');
  irisGrad.addColorStop(0.28, '#6B2EF2');
  irisGrad.addColorStop(0.62, '#A264FF');
  irisGrad.addColorStop(0.86, '#CFA3FF');
  irisGrad.addColorStop(1.0, '#F1DCFF');
  ctx.fillStyle = irisGrad;
  ctx.fillRect(cx - irisW, cy - irisH, irisW * 2, irisH * 2);

  // Subtle luminous lower crescent highlight
  const glow = ctx.createRadialGradient(cx, cy + irisH * 0.52, 6, cx, cy + irisH * 0.48, irisW * 0.72);
  glow.addColorStop(0, 'rgba(255, 240, 255, 0.92)');
  glow.addColorStop(0.45, 'rgba(198, 138, 255, 0.62)');
  glow.addColorStop(1, 'rgba(120, 50, 220, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisH * 0.45, irisW * 0.72, irisH * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp sharp radial iris lines
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(245, 220, 255, 0.22)' : 'rgba(28, 10, 64, 0.28)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.lineTo(cx + Math.cos(a) * irisW, cy + Math.sin(a) * irisH);
    ctx.stroke();
  }

  // Sharp feline vertical slit-oval pupil
  ctx.fillStyle = '#090414';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 20, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp outer dark violet rim
  ctx.strokeStyle = '#14082C';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisW - 2, irisH - 2, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle sharp glint inside iris
  ctx.fillStyle = 'rgba(255, 248, 255, 0.94)';
  ctx.beginPath();
  ctx.ellipse(cx - 32, cy - 22, 13, 8, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
