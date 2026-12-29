import * as THREE from 'three';

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.center.set(0.5, 0.5);
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeWoodMaps(seed: number, baseHex: string, grainHex: string, repeatX = 1, repeatY = 1): PBRMapSet {
  const size = 256;
  const cAlb = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cAlb.width = cBmp.width = cRgh.width = size;
  cAlb.height = cBmp.height = cRgh.height = size;

  const ctxA = cAlb.getContext('2d')!;
  const ctxB = cBmp.getContext('2d')!;
  const ctxR = cRgh.getContext('2d')!;

  const rand = seededRand(seed);

  ctxA.fillStyle = baseHex;
  ctxA.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#9a9a9a';
  ctxR.fillRect(0, 0, size, size);

  // Subtle plank seams
  const planks = 4;
  const plankH = size / planks;
  for (let p = 0; p < planks; p++) {
    const py = p * plankH;
    // Slight tone variation per plank
    ctxA.fillStyle = p % 2 === 0 ? 'rgba(255,245,230,0.06)' : 'rgba(40,22,10,0.08)';
    ctxA.fillRect(0, py, size, plankH);

    // Organic longitudinal wood grain fibers
    for (let i = 0; i < 38; i++) {
      const y0 = py + 2 + rand() * (plankH - 4);
      const amp = 1.5 + rand() * 3.5;
      const freq = 0.015 + rand() * 0.02;
      const phase = rand() * Math.PI * 2;
      const alpha = 0.09 + rand() * 0.16;

      ctxA.strokeStyle = grainHex;
      ctxA.globalAlpha = alpha;
      ctxA.lineWidth = 0.8 + rand() * 1.4;
      ctxA.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const yy = y0 + Math.sin(x * freq + phase) * amp;
        if (x === 0) ctxA.moveTo(x, yy);
        else ctxA.lineTo(x, yy);
      }
      ctxA.stroke();

      ctxB.strokeStyle = i % 2 === 0 ? '#5c5c5c' : '#a8a8a8';
      ctxB.globalAlpha = 0.25;
      ctxB.lineWidth = 1;
      ctxB.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const yy = y0 + Math.sin(x * freq + phase) * amp;
        if (x === 0) ctxB.moveTo(x, yy);
        else ctxB.lineTo(x, yy);
      }
      ctxB.stroke();

      ctxR.strokeStyle = i % 2 === 0 ? '#c4c4c4' : '#787878';
      ctxR.globalAlpha = 0.28;
      ctxR.lineWidth = 1.2;
      ctxR.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const yy = y0 + Math.sin(x * freq + phase) * amp;
        if (x === 0) ctxR.moveTo(x, yy);
        else ctxR.lineTo(x, yy);
      }
      ctxR.stroke();
    }
    ctxA.globalAlpha = 1;
    ctxB.globalAlpha = 1;
    ctxR.globalAlpha = 1;

    // Dark recessed seam between planks
    ctxA.fillStyle = 'rgba(28, 16, 8, 0.42)';
    ctxA.fillRect(0, py, size, 2);
    ctxB.fillStyle = '#202020';
    ctxB.fillRect(0, py, size, 2.5);
    ctxR.fillStyle = '#e6e6e6';
    ctxR.fillRect(0, py, size, 2.5);
  }

  return {
    map: finalizeTexture(cAlb, true, repeatX, repeatY),
    bumpMap: finalizeTexture(cBmp, false, repeatX, repeatY),
    roughnessMap: finalizeTexture(cRgh, false, repeatX, repeatY),
  };
}

function makeStoneMaps(seed: number, baseHex: string, repeatX = 1, repeatY = 1): PBRMapSet {
  const size = 256;
  const cAlb = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cAlb.width = cBmp.width = cRgh.width = size;
  cAlb.height = cBmp.height = cRgh.height = size;

  const ctxA = cAlb.getContext('2d')!;
  const ctxB = cBmp.getContext('2d')!;
  const ctxR = cRgh.getContext('2d')!;
  const rand = seededRand(seed);

  ctxA.fillStyle = baseHex;
  ctxA.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#c8c8c8';
  ctxR.fillRect(0, 0, size, size);

  // Soft mineral mottling & speckle
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 14;
    const bright = rand() > 0.48;
    ctxA.fillStyle = bright ? 'rgba(255,252,244,0.09)' : 'rgba(54,52,48,0.11)';
    ctxA.beginPath();
    ctxA.arc(x, y, r, 0, Math.PI * 2);
    ctxA.fill();

    ctxB.fillStyle = bright ? 'rgba(210,210,210,0.14)' : 'rgba(70,70,70,0.16)';
    ctxB.beginPath();
    ctxB.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctxB.fill();

    ctxR.fillStyle = bright ? 'rgba(165,165,165,0.2)' : 'rgba(235,235,235,0.2)';
    ctxR.beginPath();
    ctxR.arc(x, y, r, 0, Math.PI * 2);
    ctxR.fill();
  }

  // Fine mineral grain pores
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    ctxA.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(40,38,34,0.16)';
    ctxA.fillRect(x, y, s, s);
    ctxB.fillStyle = rand() > 0.5 ? '#b4b4b4' : '#4a4a4a';
    ctxB.fillRect(x, y, s, s);
  }

  return {
    map: finalizeTexture(cAlb, true, repeatX, repeatY),
    bumpMap: finalizeTexture(cBmp, false, repeatX, repeatY),
    roughnessMap: finalizeTexture(cRgh, false, repeatX, repeatY),
  };
}

function makeMeadowMaps(seed: number, repeatX = 16, repeatY = 16): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 256;
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cBmp.width = cRgh.width = size;
  cBmp.height = cRgh.height = size;
  const ctxB = cBmp.getContext('2d')!;
  const ctxR = cRgh.getContext('2d')!;
  const rand = seededRand(seed);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#e0e0e0';
  ctxR.fillRect(0, 0, size, size);

  // Soft clover/grass micro-relief so sunlight rakes across the ground instead of flat plastic
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 7;
    const ang = (rand() - 0.5) * 0.9;
    ctxB.strokeStyle = rand() > 0.45 ? 'rgba(215,215,215,0.34)' : 'rgba(72,72,72,0.28)';
    ctxB.lineWidth = 1.1;
    ctxB.beginPath();
    ctxB.moveTo(x, y);
    ctxB.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len);
    ctxB.stroke();

    ctxR.fillStyle = rand() > 0.5 ? 'rgba(205,205,205,0.28)' : 'rgba(244,244,244,0.25)';
    ctxR.fillRect(x, y, 2.5, 2.5);
  }

  return {
    bumpMap: finalizeTexture(cBmp, false, repeatX, repeatY),
    roughnessMap: finalizeTexture(cRgh, false, repeatX, repeatY),
  };
}

function makeBarkMaps(seed: number): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 128;
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cBmp.width = cRgh.width = size;
  cBmp.height = cRgh.height = size;
  const ctxB = cBmp.getContext('2d')!;
  const ctxR = cRgh.getContext('2d')!;
  const rand = seededRand(seed);

  ctxB.fillStyle = '#7a7a7a';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#ececec';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 64; i++) {
    const x = rand() * size;
    const w = 1.5 + rand() * 3.5;
    ctxB.fillStyle = i % 2 === 0 ? '#3e3e3e' : '#b2b2b2';
    ctxB.globalAlpha = 0.45;
    ctxB.fillRect(x, 0, w, size);
    ctxR.fillStyle = i % 2 === 0 ? '#f8f8f8' : '#c8c8c8';
    ctxR.globalAlpha = 0.35;
    ctxR.fillRect(x, 0, w, size);
  }
  ctxB.globalAlpha = 1;
  ctxR.globalAlpha = 1;

  return {
    bumpMap: finalizeTexture(cBmp, false, 1.5, 1.5),
    roughnessMap: finalizeTexture(cRgh, false, 1.5, 1.5),
  };
}

let cachedWalnut: PBRMapSet | null = null;
let cachedCedar: PBRMapSet | null = null;
let cachedStone: PBRMapSet | null = null;
let cachedMeadow: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | null = null;
let cachedBark: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | null = null;

export function getWalnutPBR(): PBRMapSet {
  if (!cachedWalnut) cachedWalnut = makeWoodMaps(401, '#8D5A36', '#4A2B16', 1, 1);
  return cachedWalnut;
}

export function getCedarPBR(): PBRMapSet {
  if (!cachedCedar) cachedCedar = makeWoodMaps(709, '#B98352', '#704926', 1, 1);
  return cachedCedar;
}

export function getStonePBR(): PBRMapSet {
  if (!cachedStone) cachedStone = makeStoneMaps(911, '#BCB5A8', 1, 1);
  return cachedStone;
}

export function getMeadowPBR(): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  if (!cachedMeadow) cachedMeadow = makeMeadowMaps(1213, 18, 18);
  return cachedMeadow;
}

export function getBarkPBR(): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  if (!cachedBark) cachedBark = makeBarkMaps(1601);
  return cachedBark;
}
