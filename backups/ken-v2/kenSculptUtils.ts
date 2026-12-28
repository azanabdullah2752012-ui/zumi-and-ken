import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Redesigned Ken Cranium (v2):
 * Sleek, anatomically coherent mythical feline skull inspired by tiger, lion, and lynx.
 * - Balanced angular skull (not overly round, not bloated)
 * - Defined smooth feline nose bridge & refined forward muzzle
 * - Clean tapered masculine jaw & soft chin
 * - Subtle natural cheek plane & brow ridge (zero stray nubs)
 * - Primary obsidian black (#120D1F) with deep charcoal tonal variation
 *   and subtle silver-lavender lower muzzle/chin transition.
 */
export function createKenCraniumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const obsidian = new THREE.Color('#120D1F');
  const deepCharcoal = new THREE.Color('#1A1724');
  const softSlate = new THREE.Color('#282334');
  const silverLavender = new THREE.Color('#C8C1D6');
  const paleChin = new THREE.Color('#D8D2E5');
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ax = Math.abs(x);

    // Refined sleek big-cat head proportions
    x *= 0.89;
    y *= 0.84;
    z *= 0.98;

    // Gentle cranial crown taper (subtle athletic feline silhouette)
    if (y > 0.25) {
      const topMask = smoothstep(0.25, 0.84, y);
      x *= 1.0 - topMask * 0.14;
      y -= topMask * 0.04;
    }

    // Defined angular cheekbone structure (lion/tiger elegance)
    const cheekBand = Math.exp(-Math.pow((y + 0.12) / 0.24, 2));
    const cheekSide = smoothstep(0.28, 0.86, ax);
    x += Math.sign(x) * cheekBand * cheekSide * 0.095;
    if (z > -0.1) {
      z += cheekBand * cheekSide * smoothstep(-0.1, 0.65, z) * 0.035;
    }

    // Smooth forward feline muzzle & straight refined nose bridge
    if (z > 0.2) {
      const front = smoothstep(0.2, 0.88, z);

      // Gentle brow arch
      const browY = Math.exp(-Math.pow((y - 0.19) / 0.12, 2));
      const browX = Math.exp(-Math.pow((ax - 0.30) / 0.24, 2));
      z += front * browY * browX * 0.068;

      // Subtle clean eye sockets so almond feline eyes nest smoothly
      const sockY = Math.exp(-Math.pow((y - 0.01) / 0.15, 2));
      const sockX = Math.exp(-Math.pow((ax - 0.33) / 0.19, 2));
      z -= front * sockY * sockX * 0.09;

      // Refined nose bridge slope transitioning into feline muzzle
      const bridgeY = Math.exp(-Math.pow((y + 0.10) / 0.22, 2));
      const bridgeX = Math.exp(-Math.pow(ax / 0.17, 2));
      z += front * bridgeY * bridgeX * 0.095;

      // Feline whisker-pad muzzle fullness
      const muzzleY = Math.exp(-Math.pow((y + 0.27) / 0.16, 2));
      const muzzleX = Math.exp(-Math.pow(ax / 0.25, 2));
      z += front * muzzleY * muzzleX * 0.19;

      // Soft gentle muzzle width contour (slightly squared tiger/lion muzzle)
      const sqMuzzle = muzzleY * Math.exp(-Math.pow((ax - 0.14) / 0.12, 2));
      z += front * sqMuzzle * 0.04;
    }

    // Refined masculine jaw taper
    if (y < -0.22) {
      const jaw = smoothstep(-0.22, -0.84, y);
      x *= 1.0 - jaw * 0.36;
      if (z > 0.1) {
        y -= jaw * 0.03 * (1 - ax * 0.8);
      }
    }

    // Sleek occiput curve (natural cat back-of-skull profile)
    if (z < -0.15) {
      const back = smoothstep(-0.15, -0.95, z);
      y += back * 0.05 * smoothstep(-0.25, 0.65, y);
      x *= 1.0 - back * 0.12;
    }

    pos.setXYZ(i, x, y, z);

    // Disciplined obsidian #120D1F + deep charcoal shading (NO dominating bright purple!)
    const topPlane = smoothstep(-0.35, 0.72, y);
    temp.copy(obsidian).lerp(deepCharcoal, topPlane * 0.78);

    // Subtle soft slate catch along brow & cheekbone planes
    const planeLight = cheekBand * cheekSide * 0.42 + smoothstep(0.08, 0.55, y) * smoothstep(0.32, 0.86, ax) * 0.25;
    temp.lerp(softSlate, clamp01(planeLight) * 0.45);

    // Natural silver-lavender lower muzzle & chin marking (blended softly, tiger/lynx style)
    const frontMask = smoothstep(0.24, 0.62, z);
    const chinBoundary = -0.26 + Math.pow(ax, 1.8) * 0.22;
    const chinMask = smoothstep(chinBoundary + 0.08, chinBoundary - 0.09, y) * frontMask * (1 - smoothstep(0.24, 0.56, ax));
    const lowerMix = silverLavender.clone().lerp(paleChin, smoothstep(-0.35, -0.58, y) * 0.5);
    temp.lerp(lowerMix, chinMask * 0.82);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    uv.setXY(i, uv.getX(i) * 2.0, uv.getY(i) * 1.6);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Anatomically coherent elongated lynx/fennec outer ear shell.
 * Narrower, sleeker, gently swept backward with realistic conch cupping & curved rim.
 * NO giant bat-wing sail proportions!
 */
export function createKenEarOuterGeometry(): THREE.BufferGeometry {
  const height = 1.06;
  const segmentsY = 26;
  const radial = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const obsidian = new THREE.Color('#120D1F');
  const charcoal = new THREE.Color('#1D1928');
  const rimCharcoal = new THREE.Color('#2B253A');
  const temp = new THREE.Color();

  for (let i = 0; i <= segmentsY; i++) {
    const t = clamp01(i / segmentsY);
    // Natural elongated feline ear width (narrow base -> gentle curve -> graceful sharp lynx tip)
    const widthProfile = Math.sin(Math.pow(Math.max(0, 1 - t), 0.78) * Math.PI * 0.5) * (0.94 + 0.14 * Math.sin(t * Math.PI));
    const halfW = Math.max(0.010, 0.28 * widthProfile);
    const halfD = Math.max(0.010, 0.135 * (1 - Math.pow(t, 0.92) * 0.86));

    // Subtle graceful backward & outward curve
    const spineY = t * height;
    const spineZ = -Math.pow(t, 1.55) * 0.14;
    const spineX = Math.pow(t, 1.8) * 0.04;

    temp.copy(obsidian).lerp(charcoal, t * 0.72);
    temp.lerp(rimCharcoal, Math.pow(t, 2.0) * 0.35);

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);

      const px = cosA * halfW;
      let pz = sinA * halfD;

      // Natural shallow inner ear conch cupping on +Z face
      if (sinA > 0) {
        const conch = (1 - cosA * cosA) * (1 - t * 0.72) * 0.095;
        pz -= conch;
      } else {
        // Soft rounded back ridge
        pz -= Math.pow(Math.abs(sinA), 2) * 0.045 * (1 - t * 0.5);
      }

      positions.push(spineX + px, spineY, spineZ + pz);
      uvs.push(j / radial, t);
      colors.push(temp.r, temp.g, temp.b);
    }
  }

  const ring = radial + 1;
  for (let i = 0; i < segmentsY; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      const c = (i + 1) * ring + (j + 1);
      const d = i * ring + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Refined silver-lavender inner ear lining recessed softly inside the outer ear conch.
 */
export function createKenEarInnerGeometry(): THREE.BufferGeometry {
  const height = 0.80;
  const wSeg = 18;
  const hSeg = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const innerDeep = new THREE.Color('#6F6685');
  const innerMid = new THREE.Color('#A79EBA');
  const innerLight = new THREE.Color('#D5CFE2');
  const temp = new THREE.Color();

  for (let iy = 0; iy <= hSeg; iy++) {
    const v = clamp01(iy / hSeg);
    const profileW = Math.sin(Math.pow(Math.max(0, 1 - v), 0.78) * Math.PI * 0.5) * (0.94 + 0.1 * Math.sin(v * Math.PI));
    const halfW = Math.max(0.008, 0.175 * profileW);
    const spineZ = -Math.pow(v, 1.55) * 0.11;
    const spineX = Math.pow(v, 1.8) * 0.03;

    if (v < 0.45) temp.copy(innerDeep).lerp(innerMid, v / 0.45);
    else temp.copy(innerMid).lerp(innerLight, (v - 0.45) / 0.55);

    for (let ix = 0; ix <= wSeg; ix++) {
      const u = ix / wSeg;
      const s = (u - 0.5) * 2;
      const x = spineX + s * halfW;
      const y = v * height;
      const cup = -(1 - s * s) * (1 - v * 0.75) * 0.045;
      positions.push(x, y, spineZ + cup);
      uvs.push(u, v);
      colors.push(temp.r, temp.g, temp.b);
    }
  }

  const stride = wSeg + 1;
  for (let iy = 0; iy < hSeg; iy++) {
    for (let ix = 0; ix < wSeg; ix++) {
      const a = iy * stride + ix;
      const b = (iy + 1) * stride + ix;
      const c = (iy + 1) * stride + (ix + 1);
      const d = iy * stride + (ix + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Refined, slender 4-point star marking gently bent to sit flush on temple & cheek.
 */
export function createKenStarMarkingGeometry(
  height = 0.135,
  width = 0.068,
  bend = 0.28
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const topY = height * 0.54;
  const botY = -height * 0.46;
  const sideX = width * 0.5;
  const innerX = width * 0.14;
  const innerY = height * 0.11;

  shape.moveTo(0, topY);
  shape.quadraticCurveTo(innerX, innerY, sideX, 0);
  shape.quadraticCurveTo(innerX, -innerY * 0.9, 0, botY);
  shape.quadraticCurveTo(-innerX, -innerY * 0.9, -sideX, 0);
  shape.quadraticCurveTo(-innerX, innerY, 0, topY);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.0025,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - (x * x * bend + y * y * bend * 0.7));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Clean, subtle feline upper lash / eyeliner curve hugging Ken's eyelid tightly.
 */
export function createKenUpperLashGeometry(radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = clamp01(i / steps);
    const angleH = THREE.MathUtils.lerp(-0.82, 0.92, t);
    const archY = Math.sin(t * Math.PI) * 0.068 + THREE.MathUtils.lerp(-0.035, 0.048, t);
    const wingOut = Math.pow(Math.max(0, t - 0.80) / 0.20, 1.8) * 0.038;
    const r = radius + 0.006;
    const x = Math.sin(angleH) * r + wingOut;
    const z = Math.cos(angleH) * r - wingOut * 0.75;
    pts.push(new THREE.Vector3(x, archY, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.015, 10, false);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) {
    const t = clamp01(i / 24);
    const center = curve.getPoint(t);
    const scale = 0.45 + Math.sin(Math.pow(t, 0.8) * Math.PI) * 0.65 + Math.pow(t, 4) * 0.16;
    for (let j = 0; j <= 10; j++) {
      const idx = i * 11 + j;
      if (idx < pos.count) {
        p.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(scale).add(center);
        pos.setXYZ(idx, p.x, p.y, p.z);
      }
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Partial spherical shell for Ken's sculpted feline eyelids.
 */
export function createKenEyelidShellGeometry(radius: number, isUpper: boolean): THREE.BufferGeometry {
  const phiStart = Math.PI * 0.06;
  const phiLength = Math.PI * 0.88;
  const thetaStart = isUpper ? 0.04 : Math.PI * 0.56;
  const thetaLength = isUpper ? Math.PI * 0.49 : Math.PI * 0.39;

  const geo = new THREE.SphereGeometry(radius, 30, 18, phiStart, phiLength, thetaStart, thetaLength);
  geo.computeVertexNormals();
  return geo;
}
