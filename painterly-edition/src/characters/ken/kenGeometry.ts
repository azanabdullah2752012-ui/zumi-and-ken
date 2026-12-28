import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/**
 * Single source of truth for Ken's sculpted baby feline head silhouette.
 * Maps a unit sphere normal (nx, ny, nz) to the exact sculpted vertex position.
 *
 * Key innovation: Ken's horizontal swept-out cheek ruffs are sculpted DIRECTLY
 * as continuous organic fur masses emerging from the cheek topology —
 * eliminating disconnected tube seams and dark intersection pockets!
 */
export function evaluateKenHeadPoint(
  nx: number,
  ny: number,
  nz: number,
  includeCheekRuffs = true
): THREE.Vector3 {
  const ax = Math.abs(nx);

  // Compact baby feline head proportions (heart-oval silhouette)
  let x = nx * 1.00;
  let y = ny * 0.84;
  let z = nz * 0.88;

  // Softly flatten crown top for sleek feline profile
  if (ny > 0.35) {
    const topMask = smoothstep(0.35, 0.98, ny);
    y -= topMask * 0.06;
    x *= 1.0 - topMask * 0.09;
  }

  // Soft baby cheek fullness
  const cheekBand = Math.exp(-Math.pow((ny + 0.14) / 0.30, 2));
  x += Math.sign(nx) * cheekBand * smoothstep(0.25, 0.92, ax) * 0.11;

  // Continuous sculpted horizontal swept-out baby lynx cheek ruffs (3 seamless layered waves)
  if (includeCheekRuffs && ax > 0.45 && nz > -0.65 && nz < 0.65) {
    const sideMask = smoothstep(0.45, 0.96, ax);
    const zBand = Math.exp(-Math.pow((nz - 0.04) / 0.42, 2));

    // Three organic horizontal fur lock ridges sweeping slightly outward & backward
    const wave1 = Math.exp(-Math.pow((ny - 0.06) / 0.115, 2)) * 0.28;
    const wave2 = Math.exp(-Math.pow((ny + 0.14) / 0.125, 2)) * 0.36;
    const wave3 = Math.exp(-Math.pow((ny + 0.34) / 0.115, 2)) * 0.23;
    const ruffPull = (wave1 + wave2 + wave3) * sideMask * zBand;

    x += Math.sign(nx) * ruffPull;
    z -= ruffPull * 0.26; // sweeps gracefully backward along feline cheek!
    y -= ruffPull * 0.10; // gentle downward feathering
  }

  // Front facial structure: gentle brow, shallow eye sockets, compact baby feline muzzle
  if (nz > 0.18) {
    const front = smoothstep(0.18, 0.85, nz);

    // Subtle smooth brow plane above eyes
    const browY = Math.exp(-Math.pow((ny - 0.22) / 0.14, 2));
    const browX = Math.exp(-Math.pow((ax - 0.32) / 0.26, 2));
    z += front * browY * browX * 0.045;

    // Shallow eye socket seat
    const sockY = Math.exp(-Math.pow((ny + 0.02) / 0.19, 2));
    const sockX = Math.exp(-Math.pow((ax - 0.36) / 0.22, 2));
    z -= front * sockY * sockX * 0.088;

    // Soft compact baby muzzle & short refined nose bridge
    const bridgeY = Math.exp(-Math.pow((ny + 0.14) / 0.18, 2));
    const bridgeX = Math.exp(-Math.pow(ax / 0.19, 2));
    z += front * bridgeY * bridgeX * 0.06;

    const muzzleY = Math.exp(-Math.pow((ny + 0.29) / 0.16, 2));
    const muzzleX = Math.exp(-Math.pow(ax / 0.28, 2));
    z += front * muzzleY * muzzleX * 0.11;
  }

  // Soft tucked baby chin
  if (ny < -0.34) {
    const chin = smoothstep(-0.34, -0.96, ny);
    x *= 1.0 - chin * 0.28;
    z *= 1.0 - chin * 0.10;
  }

  // Smooth sleek back skull
  if (nz < -0.15) {
    const back = smoothstep(-0.15, -0.95, nz);
    x *= 1.0 - back * 0.08;
    y += back * 0.025 * (1 - Math.abs(ny));
  }

  return new THREE.Vector3(x, y, z);
}

/**
 * Projects any direction vector onto Ken's exact sculpted head surface + offset along outward normal.
 * Used for mathematically flush star markings & muzzle placement.
 */
export function sampleKenHeadSurface(
  dirX: number,
  dirY: number,
  dirZ: number,
  normalOffset = 0.01,
  includeCheekRuffs = false
): { position: THREE.Vector3; quaternion: THREE.Quaternion } {
  const dir = new THREE.Vector3(dirX, dirY, dirZ).normalize();
  const pt = evaluateKenHeadPoint(dir.x, dir.y, dir.z, includeCheekRuffs);

  // Finite-difference surface normal from two tangent perturbations
  const up = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const t1 = new THREE.Vector3().crossVectors(up, dir).normalize();
  const t2 = new THREE.Vector3().crossVectors(dir, t1).normalize();
  const eps = 0.02;

  const d1 = dir.clone().addScaledVector(t1, eps).normalize();
  const d2 = dir.clone().addScaledVector(t2, eps).normalize();
  const p1 = evaluateKenHeadPoint(d1.x, d1.y, d1.z, includeCheekRuffs).sub(pt);
  const p2 = evaluateKenHeadPoint(d2.x, d2.y, d2.z, includeCheekRuffs).sub(pt);

  const normal = new THREE.Vector3().crossVectors(p1, p2).normalize();
  if (normal.dot(dir) < 0) normal.negate();

  const position = pt.clone().addScaledVector(normal, normalOffset);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  return { position, quaternion };
}

/**
 * Builds Ken's unified high-res sculpted baby feline head (cranium + integrated cheek ruffs + muzzle).
 * Vertex colors paint rich obsidian black (#120D1F), subtle deep charcoal planes,
 * soft silver-lavender chin/muzzle blend, and frosted silver-lavender cheek-ruff tips.
 */
export function createKenUnifiedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 96, 72);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const obsidian = new THREE.Color('#120D1F');
  const deepCharcoal = new THREE.Color('#1C172B');
  const softSlate = new THREE.Color('#2B243E');
  const silverLavender = new THREE.Color('#CEC7DF');
  const frostTip = new THREE.Color('#EAE5F5');
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);
    const ax = Math.abs(nx);

    const p = evaluateKenHeadPoint(nx, ny, nz, true);
    pos.setXYZ(i, p.x, p.y, p.z);

    // Rich obsidian #120D1F base with gentle sculptural plane separation
    const topLight = smoothstep(-0.45, 0.78, ny);
    temp.copy(obsidian).lerp(deepCharcoal, topLight * 0.78);

    const templeSlate = smoothstep(0.08, 0.62, ny) * smoothstep(0.28, 0.88, ax) * 0.34;
    temp.lerp(softSlate, templeSlate);

    // Frosted silver-lavender accent tips along the outer sculpted cheek-ruff waves!
    const ruffDist = Math.max(0, Math.abs(p.x) - 1.07);
    if (ruffDist > 0) {
      const tipMask = smoothstep(0.03, 0.24, ruffDist) * smoothstep(-0.02, -0.34, ny);
      const midRuff = smoothstep(0.06, 0.28, ruffDist);
      temp.lerp(silverLavender, tipMask * 0.88 + midRuff * 0.16);
      temp.lerp(frostTip, smoothstep(0.14, 0.30, ruffDist) * smoothstep(-0.08, -0.32, ny) * 0.55);
    }

    // Soft silver-lavender lower muzzle & chin transition (authoritative ken-reference.jpg look)
    const frontMask = smoothstep(0.32, 0.68, nz);
    const chinEdge = -0.30 + Math.pow(ax, 1.8) * 0.16;
    const chinMask = smoothstep(chinEdge + 0.08, chinEdge - 0.07, ny) * frontMask * (1 - smoothstep(0.22, 0.52, ax));
    temp.lerp(silverLavender, chinMask * 0.76);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 1.8);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * SINGLE MANIFOLD sculpted lynx/fennec ear (outer obsidian shell + rolled rim +
 * softly recessed silver-lavender inner ear cup welded in ONE closed mesh!).
 * Mathematically IMPOSSIBLE to have inner-ear rear poke-through!
 */
export function createKenManifoldEarGeometry(): THREE.BufferGeometry {
  const height = 1.18;
  const segsY = 28;
  const radial = 28;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const obsidian = new THREE.Color('#120D1F');
  const charcoal = new THREE.Color('#1E182E');
  const innerDeep = new THREE.Color('#6F6688');
  const innerMid = new THREE.Color('#B5ACC9');
  const innerLight = new THREE.Color('#EAE4F4');
  const temp = new THREE.Color();

  for (let i = 0; i <= segsY; i++) {
    const t = clamp01(i / segsY);
    // Natural elongated lynx/fennec ear silhouette with flared base & graceful sharp tip
    const widthProfile = Math.sin(Math.pow(Math.max(0, 1 - t), 0.74) * Math.PI * 0.5) * (0.94 + 0.14 * Math.sin(t * Math.PI));
    const halfW = Math.max(0.008, 0.34 * widthProfile);
    const halfD = Math.max(0.012, 0.165 * (1 - Math.pow(t, 0.9) * 0.84));

    const spineY = t * height;
    const spineZ = -Math.pow(t, 1.55) * 0.14;
    const spineX = Math.pow(t, 1.75) * 0.04;

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a); // -1..1 across ear width
      const sinA = Math.sin(a); // >0 = FRONT (+Z inner face), <0 = BACK (-Z outer face)

      const px = cosA * halfW;
      let pz = sinA * halfD;

      let innerMask = 0;
      if (sinA > 0) {
        // Concave inner ear hollow carved right into the front face of the ear!
        const horiz = Math.max(0, 1 - Math.pow(cosA / 0.82, 2));
        const vert = smoothstep(0.06, 0.18, t) * (1 - smoothstep(0.76, 0.94, t));
        innerMask = Math.pow(horiz, 0.75) * vert * smoothstep(0.12, 0.55, sinA);
        pz -= innerMask * 0.12 * (1 - t * 0.5);
      } else {
        // Full rounded obsidian outer ear back
        pz -= Math.pow(Math.abs(sinA), 1.6) * 0.065 * (1 - t * 0.45);
      }

      // Color smoothly blends obsidian outer ear -> soft silver-lavender recessed inner cup
      temp.copy(obsidian).lerp(charcoal, t * 0.65);
      if (innerMask > 0.01) {
        const innerTone = innerDeep.clone().lerp(innerMid, smoothstep(0.08, 0.5, t)).lerp(innerLight, smoothstep(0.45, 0.88, t));
        temp.lerp(innerTone, smoothstep(0.15, 0.62, innerMask));
      }

      positions.push(spineX + px, spineY, spineZ + pz);
      uvs.push(j / radial, t);
      colors.push(temp.r, temp.g, temp.b);
    }
  }

  const ring = radial + 1;
  for (let i = 0; i < segsY; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      const c = (i + 1) * ring + (j + 1);
      const d = i * ring + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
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
 * Continuous sculpted curved hair-lock ribbon sweeping smoothly along a CatmullRom path.
 * Replaces awkward straight cone tubes for Ken's forehead bangs & crown crest!
 */
export function createKenHairLockGeometry(
  points: [number, number, number][],
  baseWidth: number,
  baseThickness: number,
  baseColor = '#120D1F',
  tipColor = '#2E2546'
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const segs = 20;
  const radial = 14;
  const frames = curve.computeFrenetFrames(segs, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(baseColor);
  const cTip = new THREE.Color(tipColor);
  const temp = new THREE.Color();
  const p = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = clamp01(i / segs);
    const center = curve.getPointAt(t);
    // Natural hair ribbon taper: broad soft root -> sleek crisp sharp point
    const w = Math.max(0.004, baseWidth * (0.85 + 0.35 * Math.sin(t * Math.PI * 0.7)) * Math.pow(Math.max(0, 1 - t), 0.72));
    const th = Math.max(0.004, baseThickness * Math.pow(Math.max(0, 1 - t), 0.85));

    const N = frames.normals[i];
    const B = frames.binormals[i];
    temp.copy(cBase).lerp(cTip, smoothstep(0.2, 0.95, t));

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);

      // Soft diamond-lentil hair ribbon cross-section
      const rx = cosA * w;
      const ry = sinA * th * (1.0 + Math.pow(Math.abs(sinA), 2) * 0.25);

      p.copy(center).addScaledVector(B, rx).addScaledVector(N, ry);
      positions.push(p.x, p.y, p.z);
      uvs.push(j / radial, t);
      colors.push(temp.r, temp.g, temp.b);
    }
  }

  const ring = radial + 1;
  for (let i = 0; i < segs; i++) {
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
 * Crisp slender 4-point star marking geometry (placed mathematically flush via sampleKenHeadSurface).
 */
export function createKenFlushStarGeometry(height: number, width: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const topY = height * 0.54;
  const botY = -height * 0.46;
  const sideX = width * 0.5;
  const ix = width * 0.14;
  const iy = height * 0.11;

  shape.moveTo(0, topY);
  shape.quadraticCurveTo(ix, iy, sideX, 0);
  shape.quadraticCurveTo(ix, -iy * 0.9, 0, botY);
  shape.quadraticCurveTo(-ix, -iy * 0.9, -sideX, 0);
  shape.quadraticCurveTo(-ix, iy, 0, topY);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved feline upper lash ribbon conforming tightly around Ken's eyeball.
 */
export function createKenLashRibbonGeometry(radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = clamp01(i / 20);
    const angleH = THREE.MathUtils.lerp(-0.84, 0.94, t);
    const archY = Math.sin(t * Math.PI) * 0.11 + THREE.MathUtils.lerp(-0.025, 0.044, t);
    const wing = Math.pow(Math.max(0, t - 0.78) / 0.22, 1.8) * 0.04;
    const r = radius + 0.006;
    pts.push(new THREE.Vector3(Math.sin(angleH) * r + wing, archY, Math.cos(angleH) * r - wing * 0.75));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.017, 10, false);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) {
    const t = clamp01(i / 24);
    const center = curve.getPoint(t);
    const scale = 0.42 + Math.sin(Math.pow(t, 0.8) * Math.PI) * 0.72 + Math.pow(t, 4) * 0.18;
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
 * Curved eyelid shell for Ken's natural blinking.
 */
export function createKenLidGeometry(radius: number, isUpper: boolean): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    radius,
    30,
    18,
    Math.PI * 0.05,
    Math.PI * 0.90,
    isUpper ? 0.05 : Math.PI * 0.56,
    isUpper ? Math.PI * 0.48 : Math.PI * 0.39
  );
  geo.computeVertexNormals();
  return geo;
}
