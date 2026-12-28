import * as THREE from 'three';

/**
 * High-DPI procedural CanvasTexture generators for Zumi & Ken.
 * Gives plush fur silky directional grain (zero plastic look) and paints
 * luminous, expressive violet fantasy eyes matching zumi-reference.jpg.
 */

export interface PlushFurMaps {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

let cachedFurMaps: PlushFurMaps | null = null;

export function createPlushFurMaps(): PlushFurMaps {
  // Reuse one shared procedural 512x512 fur texture set (prevents 3x redundant canvas bakes!)
  if (cachedFurMaps) {
    return cachedFurMaps;
  }
  const size = 512;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Neutral base
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper so renders are consistent
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Thousands of fine silky fur strokes with subtle soft curvature
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 10 + rand() * 18;
    const sway = (rand() - 0.5) * 4.5;
    const v = Math.floor(110 + rand() * 90);
    const rv = Math.floor(185 + rand() * 62);

    bCtx.strokeStyle = `rgba(${v},${v},${v},0.34)`;
    bCtx.lineWidth = 0.8 + rand() * 1.4;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.quadraticCurveTo(x + sway * 0.5, y + len * 0.5, x + sway, y + len);
    bCtx.stroke();

    rCtx.strokeStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rCtx.lineWidth = 1.0 + rand() * 1.5;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.quadraticCurveTo(x + sway * 0.5, y + len * 0.5, x + sway, y + len);
    rCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 2.5);
  bumpMap.colorSpace = THREE.NoColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 2.5);
  roughnessMap.colorSpace = THREE.NoColorSpace;

  cachedFurMaps = {
    bumpMap,
    roughnessMap,
    // Shared singleton stays alive across view switches for instant subsequent loads
    dispose: () => {},
  };
  return cachedFurMaps;
}

/**
 * Painted high-DPI Zumi eyeball texture (equirectangular UV centered on front +Z at u=0.5, v=0.5).
 * Features deep indigo upper iris, glowing orchid-lavender crescent at bottom,
 * radial iris fibers, crisp dark obsidian-indigo pupil, and delicate star glints.
 */
export function createZumiEyeTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Soft warm lavender-white sclera (never sterile flat #fff)
  const scleraGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 45, w * 0.5, h * 0.5, 220);
  scleraGrad.addColorStop(0, '#FBF9FF');
  scleraGrad.addColorStop(0.65, '#ECE6F8');
  scleraGrad.addColorStop(1, '#CFC3E8');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle top upper-lid ambient shadow across sclera
  const lidShade = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.49);
  lidShade.addColorStop(0, 'rgba(38, 22, 72, 0.35)');
  lidShade.addColorStop(1, 'rgba(38, 22, 72, 0)');
  ctx.fillStyle = lidShade;
  ctx.fillRect(0, h * 0.2, w, h * 0.3);

  // Eye center on sphere's +X -> we'll orient mesh so iris sits at +Z
  const cx = w * 0.5;
  const cy = h * 0.5;
  const irisR = 112;

  ctx.save();
  ctx.beginPath();
  // Slightly tall oval to read as big charming almond-round anime-3D eye
  ctx.ellipse(cx, cy, irisR * 0.88, irisR * 1.04, 0, 0, Math.PI * 2);
  ctx.clip();

  // Base vertical iris gradient: dark royal indigo top -> luminous orchid-violet -> glowing lilac bottom
  const irisGrad = ctx.createLinearGradient(cx, cy - irisR * 1.05, cx, cy + irisR * 1.05);
  irisGrad.addColorStop(0.0, '#1B0E38');
  irisGrad.addColorStop(0.28, '#3B1E75');
  irisGrad.addColorStop(0.55, '#6C3FC4');
  irisGrad.addColorStop(0.78, '#AE7CF2');
  irisGrad.addColorStop(1.0, '#E3C8FF');
  ctx.fillStyle = irisGrad;
  ctx.fillRect(cx - irisR, cy - irisR * 1.1, irisR * 2, irisR * 2.2);

  // Glowing bottom crescent reflection inside the iris
  const glowCrescent = ctx.createRadialGradient(cx, cy + irisR * 0.56, 8, cx, cy + irisR * 0.48, irisR * 0.72);
  glowCrescent.addColorStop(0, 'rgba(246, 232, 255, 0.92)');
  glowCrescent.addColorStop(0.45, 'rgba(195, 146, 255, 0.65)');
  glowCrescent.addColorStop(1, 'rgba(120, 72, 200, 0)');
  ctx.fillStyle = glowCrescent;
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.48, irisR * 0.72, irisR * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Radial iris silk fibers for rich jewel-like depth
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const len = irisR * (0.45 + ((i * 37) % 10) * 0.05);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(230, 205, 255, 0.16)' : 'rgba(24, 10, 52, 0.24)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (irisR * 0.28), cy + Math.sin(a) * (irisR * 0.34));
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * (len * 1.12));
    ctx.stroke();
  }

  // Deep obsidian-indigo pupil
  const pupilGrad = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy, 48);
  pupilGrad.addColorStop(0, '#0D061C');
  pupilGrad.addColorStop(0.75, '#190C36');
  pupilGrad.addColorStop(1, 'rgba(34, 16, 70, 0)');
  ctx.fillStyle = pupilGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 41, 49, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft purple-indigo outer limbal ring
  ctx.strokeStyle = '#1E0F42';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.86, irisR * 1.02, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Upper eyelid drop shadow cast inside the iris
  const topDrop = ctx.createLinearGradient(0, cy - irisR, 0, cy - 4);
  topDrop.addColorStop(0, 'rgba(18, 9, 38, 0.72)');
  topDrop.addColorStop(1, 'rgba(18, 9, 38, 0)');
  ctx.fillStyle = topDrop;
  ctx.fillRect(cx - irisR, cy - irisR * 1.1, irisR * 2, irisR * 1.1);

  // Subtle painted 4-point sparkle glint inside lower iris (matches Zumi magical feel)
  ctx.fillStyle = 'rgba(255, 250, 255, 0.88)';
  const sx = cx + 28;
  const sy = cy + 44;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 16);
  ctx.quadraticCurveTo(sx + 3, sy - 3, sx + 13, sy);
  ctx.quadraticCurveTo(sx + 3, sy + 3, sx, sy + 16);
  ctx.quadraticCurveTo(sx - 3, sy + 3, sx - 13, sy);
  ctx.quadraticCurveTo(sx - 3, sy - 3, sx, sy - 16);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a subtle warm-lavender crystalline shimmer texture for Zumi's horns.
 */
export function createCrystalBumpMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal crystalline growth bands
  for (let y = 0; y < size; y += 6) {
    const shade = 116 + Math.floor(Math.sin(y * 0.14) * 26);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 3);
  }

  // Diagonal shimmer facets
  for (let i = 0; i < 40; i++) {
    const x = (i * 53) % size;
    const y = (i * 97) % size;
    ctx.strokeStyle = 'rgba(215, 215, 215, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 28, y + 60);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}
