import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Ken's sculpted angular feline-wolf-lynx skull.
 * Slimmer, taller, and sharper than Zumi's round head:
 * - Strong angular brow ridge and defined cheekbones (lion/tiger influence)
 * - Subtle sleek feline muzzle projecting forward
 * - Tapered masculine jaw/chin
 * - Obsidian black (#120D1F) primary coat with deep plum tonal planes,
 *   crisp violet rim undertones, and pale silver-lavender lower muzzle/chin wedge.
 */
export function createKenCraniumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const obsidian = new THREE.Color('#120D1F');
  const darkPlum = new THREE.Color('#1D1533');
  const slateViolet = new THREE.Color('#2F2250');
  const rimViolet = new THREE.Color('#5A3E96');
  const silverLavender = new THREE.Color('#CFC6E4');
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ax = Math.abs(x);

    // Slimmer, slightly taller, sleeker angular proportion than Zumi
    x *= 0.94;
    y *= 0.88;
    z *= 0.96;

    // Sharper angular cheekbones (lion/tiger sculpted plane)
    const cheekY = Math.exp(-Math.pow((y + 0.14) / 0.24, 2));
    const cheekX = smoothstep(0.28, 0.88, ax);
    x += Math.sign(x) * cheekY * cheekX * 0.13;
    if (z > 0) {
      z += cheekY * cheekX * smoothstep(0, 0.65, z) * 0.04;
    }

    // Subtle sleek angled feline brow ridge above narrow eyes
    if (z > 0.25) {
      const frontMask = smoothstep(0.25, 0.88, z);
      const browY = Math.exp(-Math.pow((y - 0.18) / 0.13, 2));
      const browX = Math.exp(-Math.pow((ax - 0.34) / 0.24, 2));
      // Slants slightly downward inward toward nose bridge (confident lynx/tiger look)
      const browSlope = (ax - 0.32) * 0.06;
      z += frontMask * browY * browX * (0.095 + browSlope * 0.3);

      // Deepened crisp eye socket recess for sharp shadows over narrow eyes
      const sockY = Math.exp(-Math.pow((y + 0.01) / 0.17, 2));
      const sockX = Math.exp(-Math.pow((ax - 0.36) / 0.22, 2));
      z -= frontMask * sockY * sockX * 0.105;

      // Sleek tapered feline muzzle bridge projecting slightly forward
      const muzzleY = Math.exp(-Math.pow((y + 0.25) / 0.18, 2));
      const muzzleX = Math.exp(-Math.pow(ax / 0.26, 2));
      z += frontMask * muzzleY * muzzleX * 0.21;

      // Sharp masculine angular jawline taper below cheeks
      if (y < -0.24) {
        const jawMask = smoothstep(-0.24, -0.88, y);
        x *= 1.0 - jawMask * 0.38;
        y -= jawMask * 0.04 * (1 - ax); // crisp slightly pointed chin
      }
    } else if (y < -0.3) {
      const rearJaw = smoothstep(-0.3, -0.88, y);
      x *= 1.0 - rearJaw * 0.28;
    }

    // Sleek swept-back crown crest / occiput
    if (z < -0.15) {
      const backMask = smoothstep(-0.15, -0.92, z);
      y += backMask * 0.06 * smoothstep(-0.2, 0.7, y);
      x *= 1.0 - backMask * 0.12;
    }

    // Slight upper cranium flatness for messy bangs & halo separation
    if (y > 0.35) {
      const crownMask = smoothstep(0.35, 0.88, y);
      y -= crownMask * 0.05;
    }

    pos.setXYZ(i, x, y, z);

    // Rich obsidian #120D1F with visible sculptural plane separation
    const topPlane = smoothstep(-0.4, 0.78, y);
    temp.copy(obsidian).lerp(darkPlum, topPlane * 0.72);

    // Cheekbone & brow plane subtle slate-violet lift so silhouette reads cleanly
    const facetLight = cheekY * cheekX * 0.45 + smoothstep(0.1, 0.65, y) * smoothstep(0.3, 0.9, ax) * 0.3;
    temp.lerp(slateViolet, clamp01(facetLight) * 0.48);

    // Crisp violet rim hint along outer edges & rear crown
    const edgeMask = smoothstep(0.68, 0.98, ax) * smoothstep(-0.25, 0.55, y);
    temp.lerp(rimViolet, edgeMask * 0.16);

    // Subtle silver-lavender lower muzzle & chin wedge (matches ken-reference.jpg)
    const frontMask = smoothstep(0.18, 0.52, z);
    const muzzleCurveY = -0.22 + Math.pow(ax, 1.6) * 0.14;
    const chinMask = smoothstep(muzzleCurveY + 0.07, muzzleCurveY - 0.08, y) * frontMask * (1 - smoothstep(0.28, 0.68, ax));
    temp.lerp(silverLavender, chinMask * 0.88);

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
 * Extra-long, sharp, swept-back fennec/lynx outer ear blade.
 * Base at y=0, tip reaching y=1.38 with dramatic elegant width and sharp lynx apex.
 */
export function createKenEarOuterGeometry(): THREE.BufferGeometry {
  const height = 1.38;
  const segmentsY = 26;
  const radial = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const obsidian = new THREE.Color('#120D1F');
  const darkPlum = new THREE.Color('#231840');
  const violetTip = new THREE.Color('#5A3D94');
  const temp = new THREE.Color();

  for (let i = 0; i <= segmentsY; i++) {
    const t = clamp01(i / segmentsY);
    // Broad fennec base flaring elegantly and tapering to razor lynx tip
    const widthProfile = Math.sin(Math.pow(Math.max(0, 1 - t), 0.72) * Math.PI * 0.5) * (0.94 + 0.24 * Math.sin(t * Math.PI * 0.9));
    const halfW = Math.max(0.008, 0.42 * widthProfile);
    const halfD = Math.max(0.008, 0.145 * Math.pow(Math.max(0, 1 - t), 0.78));

    // Gentle elegant backward & upward sweep
    const spineY = t * height;
    const spineZ = -Math.pow(t, 1.7) * 0.20;
    const spineX = Math.pow(t, 2.0) * 0.08;

    temp.copy(obsidian).lerp(darkPlum, t * 0.75);
    temp.lerp(violetTip, Math.pow(t, 2.2) * 0.28);

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);

      let px = cosA * halfW;
      let pz = sinA * halfD;

      // Sculpt hollow forward concavity on +Z inner face so plumes nestle inside
      if (sinA > 0) {
        const hollow = (1 - cosA * cosA) * (1 - t * 0.65) * 0.14;
        pz -= hollow;
      } else {
        // Sharp subtle central ridge along the back of the ear
        pz -= Math.pow(Math.abs(sinA), 2) * 0.05 * (1 - t * 0.5);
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
 * Silver-lavender cupped inner ear lining sculpted to sit snugly inside Ken's elongated ear.
 */
export function createKenEarInnerGeometry(): THREE.BufferGeometry {
  const height = 1.12;
  const wSeg = 18;
  const hSeg = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const innerBase = new THREE.Color('#7B66AB');
  const innerMid = new THREE.Color('#BFAFE0');
  const innerTip = new THREE.Color('#EAE3F8');
  const temp = new THREE.Color();

  for (let iy = 0; iy <= hSeg; iy++) {
    const v = clamp01(iy / hSeg);
    const profileW = Math.sin(Math.pow(Math.max(0, 1 - v), 0.72) * Math.PI * 0.5) * (0.94 + 0.2 * Math.sin(v * Math.PI * 0.9));
    const halfW = Math.max(0.008, 0.30 * profileW);
    const spineZ = -Math.pow(v, 1.7) * 0.16;
    const spineX = Math.pow(v, 2.0) * 0.065;

    if (v < 0.45) temp.copy(innerBase).lerp(innerMid, v / 0.45);
    else temp.copy(innerMid).lerp(innerTip, (v - 0.45) / 0.55);

    for (let ix = 0; ix <= wSeg; ix++) {
      const u = ix / wSeg;
      const s = (u - 0.5) * 2;
      const x = spineX + s * halfW;
      const y = v * height;
      const cup = -(1 - s * s) * (1 - v * 0.7) * 0.065;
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
 * Crisp elongated 4-point silver-lavender star marking curved to integrate seamlessly
 * into Ken's temple and cheek planes (never a floating sticker!).
 */
export function createKenStarMarkingGeometry(
  height = 0.17,
  width = 0.085,
  bend = 0.25
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const topY = height * 0.56;
  const botY = -height * 0.44;
  const sideX = width * 0.5;
  const innerX = width * 0.14;
  const innerY = height * 0.11;

  shape.moveTo(0, topY);
  shape.quadraticCurveTo(innerX, innerY, sideX, 0);
  shape.quadraticCurveTo(innerX, -innerY * 0.9, 0, botY);
  shape.quadraticCurveTo(-innerX, -innerY * 0.9, -sideX, 0);
  shape.quadraticCurveTo(-innerX, innerY, 0, topY);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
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
 * Sharp narrow slanted upper feline eyeliner/lash ribbon hugging Ken's eye curve.
 */
export function createKenUpperLashGeometry(radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = clamp01(i / steps); // 0 = inner lowered corner, 1 = outer swept wing
    const angleH = THREE.MathUtils.lerp(-0.82, 0.98, t);
    // Low confident slanted arch rising fiercely toward the outer corner
    const archY = Math.sin(t * Math.PI) * 0.068 + THREE.MathUtils.lerp(-0.045, 0.075, t);
    const wingOut = Math.pow(Math.max(0, t - 0.72) / 0.28, 1.8) * 0.065;
    const r = radius + 0.010;
    const x = Math.sin(angleH) * r + wingOut;
    const z = Math.cos(angleH) * r - wingOut * 0.75;
    pts.push(new THREE.Vector3(x, archY, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.022, 10, false);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) {
    const t = clamp01(i / 24);
    const center = curve.getPoint(t);
    const scale = 0.45 + Math.sin(Math.pow(t, 0.8) * Math.PI) * 0.72 + Math.pow(t, 4) * 0.28;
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
 * Partial curved spherical shell for Ken's sharp feline eyelids.
 */
export function createKenEyelidShellGeometry(radius: number, isUpper: boolean): THREE.BufferGeometry {
  const phiStart = Math.PI * 0.06;
  const phiLength = Math.PI * 0.88;
  const thetaStart = isUpper ? 0.05 : Math.PI * 0.54;
  const thetaLength = isUpper ? Math.PI * 0.52 : Math.PI * 0.42;

  const geo = new THREE.SphereGeometry(radius, 30, 18, phiStart, phiLength, thetaStart, thetaLength);
  geo.computeVertexNormals();
  return geo;
}
