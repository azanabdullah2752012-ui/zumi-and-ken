import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Ken Original Baby Reconstruction — Cranium Geometry.
 * Compact, endearing baby feline proportions (inspired by ken-reference.jpg):
 * - Slightly wide, softly angular baby skull (NOT a long adult fox/panther snout,
 *   and NOT a puffy oversized round ball like Zumi)
 * - Short, refined baby muzzle tucked cleanly into soft cheeks
 * - Smooth eye sockets ready for expressive glowing electric-violet eyes
 * - Obsidian black (#120D1F) primary fur with deep charcoal sculptural planes
 *   and subtle silver-lavender lower chin/muzzle accent.
 */
export function createKenCraniumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const obsidian = new THREE.Color('#120D1F');
  const deepCharcoal = new THREE.Color('#1B1629');
  const softSlate = new THREE.Color('#2B243D');
  const silverLavender = new THREE.Color('#CFC9DF');
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ax = Math.abs(x);

    // Compact, cute baby feline proportions (wider & softer than adult, sleeker than Zumi)
    x *= 1.02;
    y *= 0.85;
    z *= 0.88;

    // Gentle cranial flatten so bangs & halo sit cleanly
    if (y > 0.30) {
      const topMask = smoothstep(0.30, 0.85, y);
      y -= topMask * 0.05;
      x *= 1.0 - topMask * 0.08;
    }

    // Soft baby cheek fullness transitioning cleanly into horizontal cheek ruffs
    const cheekBand = Math.exp(-Math.pow((y + 0.16) / 0.28, 2));
    const cheekSide = smoothstep(0.24, 0.90, ax);
    x += Math.sign(x) * cheekBand * cheekSide * 0.12;
    if (z > -0.1) {
      z += cheekBand * cheekSide * smoothstep(-0.1, 0.7, z) * 0.055;
    }

    // Short, subtle, adorable baby feline muzzle (NOT a long adult snout!)
    if (z > 0.25) {
      const front = smoothstep(0.25, 0.86, z);

      // Soft brow arch above eyes
      const browY = Math.exp(-Math.pow((y - 0.20) / 0.14, 2));
      const browX = Math.exp(-Math.pow((ax - 0.34) / 0.26, 2));
      z += front * browY * browX * 0.052;

      // Gentle shallow eye sockets for expressive big-ish baby feline eyes
      const sockY = Math.exp(-Math.pow((y + 0.01) / 0.19, 2));
      const sockX = Math.exp(-Math.pow((ax - 0.38) / 0.22, 2));
      z -= front * sockY * sockX * 0.082;

      // Short compact baby muzzle projection
      const muzzleY = Math.exp(-Math.pow((y + 0.26) / 0.16, 2));
      const muzzleX = Math.exp(-Math.pow(ax / 0.26, 2));
      z += front * muzzleY * muzzleX * 0.105;
    }

    // Soft compact baby chin taper
    if (y < -0.32) {
      const jaw = smoothstep(-0.32, -0.85, y);
      x *= 1.0 - jaw * 0.28;
      z *= 1.0 - jaw * 0.10;
    }

    // Clean smooth back skull
    if (z < -0.15) {
      const back = smoothstep(-0.15, -0.88, z);
      x *= 1.0 - back * 0.08;
      y += back * 0.02 * (1 - Math.abs(y));
    }

    pos.setXYZ(i, x, y, z);

    // Disciplined obsidian #120D1F with visible dark charcoal planes (violet stays an accent!)
    const topPlane = smoothstep(-0.4, 0.72, y);
    temp.copy(obsidian).lerp(deepCharcoal, topPlane * 0.78);

    const cheekSheen = cheekBand * cheekSide * 0.35 + smoothstep(0.12, 0.58, y) * smoothstep(0.3, 0.88, ax) * 0.22;
    temp.lerp(softSlate, clamp01(cheekSheen) * 0.42);

    // Subtle silver-lavender lower chin/muzzle accent (matches ken-reference.jpg baby look)
    const frontMask = smoothstep(0.28, 0.62, z);
    const chinBoundary = -0.31 + Math.pow(ax, 1.8) * 0.18;
    const chinMask = smoothstep(chinBoundary + 0.07, chinBoundary - 0.07, y) * frontMask * (1 - smoothstep(0.24, 0.56, ax));
    temp.lerp(silverLavender, chinMask * 0.72);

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
 * Ken's signature extra-long, sharp, swept-back fennec/lynx outer ear shell.
 * Sculpted thickness with clean concave inner conch so inner plumes sit snugly
 * inside without poking through the back of the ear!
 */
export function createKenEarOuterGeometry(): THREE.BufferGeometry {
  const height = 1.18;
  const segmentsY = 26;
  const radial = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const obsidian = new THREE.Color('#120D1F');
  const charcoal = new THREE.Color('#1E182D');
  const rimCharcoal = new THREE.Color('#2E2642');
  const temp = new THREE.Color();

  for (let i = 0; i <= segmentsY; i++) {
    const t = clamp01(i / segmentsY);
    const widthProfile = Math.sin(Math.pow(Math.max(0, 1 - t), 0.74) * Math.PI * 0.5) * (0.94 + 0.16 * Math.sin(t * Math.PI));
    const halfW = Math.max(0.010, 0.34 * widthProfile);
    // Solid thickness from front to back prevents any inner-plume rear poke-through!
    const halfD = Math.max(0.012, 0.16 * (1 - Math.pow(t, 0.9) * 0.82));

    const spineY = t * height;
    const spineZ = -Math.pow(t, 1.55) * 0.16;
    const spineX = Math.pow(t, 1.8) * 0.05;

    temp.copy(obsidian).lerp(charcoal, t * 0.72);
    temp.lerp(rimCharcoal, Math.pow(t, 2.0) * 0.32);

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);

      const px = cosA * halfW;
      let pz = sinA * halfD;

      if (sinA > 0) {
        // Shallow forward conch cupping
        const conch = (1 - cosA * cosA) * (1 - t * 0.7) * 0.065;
        pz -= conch;
      } else {
        // Generous rounded back ear wall (prevents rear poke-through!)
        pz -= Math.pow(Math.abs(sinA), 1.8) * 0.075 * (1 - t * 0.45);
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
 * Silver-lavender inner ear conch lining recessed cleanly inside the ear front face.
 */
export function createKenEarInnerGeometry(): THREE.BufferGeometry {
  const height = 0.88;
  const wSeg = 18;
  const hSeg = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const innerDeep = new THREE.Color('#776D91');
  const innerMid = new THREE.Color('#B4ABC9');
  const innerLight = new THREE.Color('#E3DDEF');
  const temp = new THREE.Color();

  for (let iy = 0; iy <= hSeg; iy++) {
    const v = clamp01(iy / hSeg);
    const profileW = Math.sin(Math.pow(Math.max(0, 1 - v), 0.74) * Math.PI * 0.5) * (0.94 + 0.12 * Math.sin(v * Math.PI));
    const halfW = Math.max(0.008, 0.21 * profileW);
    const spineZ = -Math.pow(v, 1.55) * 0.12;
    const spineX = Math.pow(v, 1.8) * 0.035;

    if (v < 0.45) temp.copy(innerDeep).lerp(innerMid, v / 0.45);
    else temp.copy(innerMid).lerp(innerLight, (v - 0.45) / 0.55);

    for (let ix = 0; ix <= wSeg; ix++) {
      const u = ix / wSeg;
      const s = (u - 0.5) * 2;
      const x = spineX + s * halfW;
      const y = v * height;
      const cup = -(1 - s * s) * (1 - v * 0.72) * 0.038;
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
 * Crisp slender 4-point silver-lavender star marking curved to hug temple/cheek flush.
 */
export function createKenStarMarkingGeometry(
  height = 0.145,
  width = 0.072,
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
    pos.setZ(i, pos.getZ(i) - (x * x * bend + y * y * bend * 0.65));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Expressive winged feline upper eyeliner/lash curve hugging Ken's baby eye.
 */
export function createKenUpperLashGeometry(radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = clamp01(i / steps);
    const angleH = THREE.MathUtils.lerp(-0.84, 0.94, t);
    const archY = Math.sin(t * Math.PI) * 0.115 + THREE.MathUtils.lerp(-0.028, 0.048, t);
    const wingOut = Math.pow(Math.max(0, t - 0.78) / 0.22, 1.8) * 0.042;
    const r = radius + 0.007;
    const x = Math.sin(angleH) * r + wingOut;
    const z = Math.cos(angleH) * r - wingOut * 0.75;
    pts.push(new THREE.Vector3(x, archY, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.018, 10, false);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) {
    const t = clamp01(i / 24);
    const center = curve.getPoint(t);
    const scale = 0.44 + Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.72 + Math.pow(t, 4) * 0.18;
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
 * Curved spherical eyelid shell conforming cleanly to Ken's eye sphere.
 */
export function createKenEyelidShellGeometry(radius: number, isUpper: boolean): THREE.BufferGeometry {
  const phiStart = Math.PI * 0.05;
  const phiLength = Math.PI * 0.90;
  const thetaStart = isUpper ? 0.05 : Math.PI * 0.56;
  const thetaLength = isUpper ? Math.PI * 0.48 : Math.PI * 0.39;

  const geo = new THREE.SphereGeometry(radius, 30, 18, phiStart, phiLength, thetaStart, thetaLength);
  geo.computeVertexNormals();
  return geo;
}
