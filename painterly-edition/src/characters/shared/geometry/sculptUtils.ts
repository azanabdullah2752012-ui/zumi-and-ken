import * as THREE from 'three';

/**
 * Custom procedural sculpting utilities for Zumi & Ken.
 * Avoids raw sphere/cone/capsule silhouettes by generating curved, ridged,
 * anatomically proportioned BufferGeometry forms.
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Zumi's sculpted cranium:
 * Wide, slightly flattened crown, plush full lower cheeks, gently projecting
 * central muzzle plane, slight recessed eye sockets, and tapered soft chin.
 * Uses vertex colors for seamless indigo-plum -> lilac-white face transitions
 * combined with procedural UV fur normal/roughness maps.
 */
export function createZumiCraniumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const deepIndigo = new THREE.Color('#231A38');
  const crownPlum = new THREE.Color('#30234B');
  const midLavender = new THREE.Color('#4A396F');
  const paleLilac = new THREE.Color('#E3DAF2');
  const softCreamLilac = new THREE.Color('#EDE7F7');
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ax = Math.abs(x);

    // Wide, slightly flattened head silhouette
    x *= 1.18;
    y *= 0.87;
    z *= 0.90;

    // Slight top cranium flatten so horns & crown fur nestle naturally
    if (y > 0.25) {
      const topMask = smoothstep(0.25, 0.87, y);
      y -= topMask * 0.09;
      x *= 1.0 - topMask * 0.07;
    }

    // Full, soft lower cheek volume (iconic squat Lumori face)
    const cheekBand = Math.exp(-Math.pow((y + 0.22) / 0.34, 2));
    const cheekSide = smoothstep(0.18, 0.98, ax);
    x += Math.sign(x) * cheekBand * cheekSide * 0.20;
    if (z > -0.1) {
      z += cheekBand * smoothstep(0.15, 0.85, ax) * smoothstep(-0.1, 0.75, z) * 0.085;
    }

    // Subtle tapered chin tuck under muzzle
    if (y < -0.45) {
      const chinMask = smoothstep(-0.45, -0.87, y);
      z *= 1.0 - chinMask * 0.16;
      x *= 1.0 - chinMask * 0.18;
      y += chinMask * 0.04;
    }

    // Soft rounded muzzle projection at center lower face
    if (z > 0.25) {
      const frontMask = smoothstep(0.25, 0.85, z);
      const muzzleHeight = Math.exp(-Math.pow((y + 0.29) / 0.18, 2));
      const muzzleWidth = Math.exp(-Math.pow(ax / 0.32, 2));
      z += frontMask * muzzleHeight * muzzleWidth * 0.145;

      // Subtle brow fullness above eyes
      const browHeight = Math.exp(-Math.pow((y - 0.28) / 0.16, 2));
      const browWidth = Math.exp(-Math.pow((ax - 0.42) / 0.28, 2));
      z += frontMask * browHeight * browWidth * 0.055;

      // Gentle shallow eye socket recess so large eyes seat cleanly with depth
      const socketY = Math.exp(-Math.pow((y + 0.02) / 0.24, 2));
      const socketX = Math.exp(-Math.pow((ax - 0.46) / 0.27, 2));
      z -= frontMask * socketY * socketX * 0.085;
    }

    // Subtle fuller back skull / occiput curve
    if (z < -0.2) {
      const backMask = smoothstep(-0.2, -0.9, z);
      y += backMask * 0.03 * (1 - Math.abs(y));
      x *= 1.0 - backMask * 0.06;
    }

    // Tiny soft fur-contour micro-undulation around cheek silhouette (keeps it plush, not smooth egg)
    const fluffAngle = Math.atan2(y, x);
    const sideFluffMask = cheekBand * smoothstep(0.65, 1.15, ax) * smoothstep(-0.5, 0.4, z);
    const microTuft = Math.sin(fluffAngle * 7.0) * 0.018 + Math.cos(fluffAngle * 11.0) * 0.009;
    x += Math.sign(x) * sideFluffMask * microTuft;

    pos.setXYZ(i, x, y, z);

    // Vertex color mask: iconic dark indigo-plum upper head + pale lilac-white lower face/muzzle
    const faceFrontMask = smoothstep(0.02, 0.42, z);
    // W-shaped / curved anime cheek boundary rising slightly at outer cheeks
    const boundaryY = -0.18 + Math.pow(ax, 1.35) * 0.17 - Math.exp(-Math.pow(ax / 0.25, 2)) * 0.04;
    const whiteMask = smoothstep(boundaryY + 0.10, boundaryY - 0.07, y) * faceFrontMask;

    // Slight top/back tonal modulation so head never looks flat
    const crownShade = smoothstep(-0.4, 0.78, y);
    temp.copy(deepIndigo).lerp(crownPlum, crownShade * 0.65 + (z < 0 ? 0.15 : 0));

    // Soft lavender bounce light along upper forehead edge & temples
    const templeLight = smoothstep(0.35, 1.05, ax) * smoothstep(-0.1, 0.5, y) * smoothstep(-0.3, 0.6, z);
    temp.lerp(midLavender, templeLight * 0.28);

    // Blend into pale lilac-white muzzle & lower cheek mask
    const noseGlow = Math.exp(-Math.pow(ax / 0.28, 2) - Math.pow((y + 0.28) / 0.22, 2)) * faceFrontMask;
    const lowerColor = paleLilac.clone().lerp(softCreamLilac, noseGlow * 0.55);
    temp.lerp(lowerColor, whiteMask);

    // Soft subtle blush tint right below outer eyes on the pale cheek
    const blush = Math.exp(-Math.pow((ax - 0.58) / 0.20, 2) - Math.pow((y + 0.24) / 0.11, 2)) * faceFrontMask * whiteMask;
    temp.lerp(new THREE.Color('#E3C8E8'), blush * 0.35);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    // Better spherical UV wrap scaled for fur grain
    uv.setXY(i, uv.getX(i) * 2.0, uv.getY(i) * 1.5);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export interface FurTuftOptions {
  length: number;
  width: number;
  thickness: number;
  curveY?: number;     // upward/downward arch along length
  curveZ?: number;     // forward/backward sweep along length
  twist?: number;      // subtle twist in radians
  baseColor?: string;
  tipColor?: string;
  ridgeSharpness?: number;
  segments?: number;
}

/**
 * Generates a single sculpted, tapered volumetric fur lock along +Y axis (root at y=0, tip at y=length).
 * Diamond-almond cross section with a subtle front ridge spine so studio light catches crisp plush edges.
 */
export function createFurTuftGeometry(opts: FurTuftOptions): THREE.BufferGeometry {
  const {
    length,
    width,
    thickness,
    curveY = 0,
    curveZ = 0,
    twist = 0,
    baseColor = '#2A1F42',
    tipColor = '#CFC3E8',
    ridgeSharpness = 0.22,
    segments = 14,
  } = opts;

  const radial = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(baseColor);
  const cTip = new THREE.Color(tipColor);
  const cTemp = new THREE.Color();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments; // 0 = root, 1 = sharp tapered tip

    // Width profile: slightly plump near base/lower-mid, then graceful sharp taper
    const tSafe = clamp01(t);
    const widthProfile = Math.sin(Math.pow(tSafe, 0.55) * Math.PI) * 0.65 + (1 - tSafe) * 0.52;
    const tipPinch = tSafe > 0.85 ? Math.pow(Math.max(0, 1 - (tSafe - 0.85) / 0.15), 0.75) : 1;
    const w = Math.max(0.004, width * widthProfile * tipPinch);
    const th = Math.max(0.004, thickness * (1 - Math.pow(tSafe, 1.15)) * (0.75 + 0.35 * Math.sin(tSafe * Math.PI)));

    // Center spine curve
    const spineX = curveY * tSafe * tSafe;
    const spineY = length * tSafe;
    const spineZ = curveZ * tSafe * tSafe;
    const angleTwist = twist * tSafe;
    const cosT = Math.cos(angleTwist);
    const sinT = Math.sin(angleTwist);

    // Gradient color from root to tip
    const colorBlend = smoothstep(0.12, 0.92, tSafe);
    cTemp.copy(cBase).lerp(cTip, colorBlend);

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      // Almond/diamond cross section for sculpted stylized fur clump silhouette
      let lx = Math.cos(a) * w;
      let lz = Math.sin(a) * th;
      // Slight central spine ridge on front/back
      const ridge = Math.pow(Math.abs(Math.sin(a)), 3) * ridgeSharpness * th;
      lz += Math.sign(Math.sin(a)) * ridge;
      // Slight flare pinching on the lateral edges
      lx *= 1.0 + Math.pow(Math.abs(Math.cos(a)), 4) * 0.12;

      const rx = lx * cosT - lz * sinT;
      const rz = lx * sinT + lz * cosT;

      positions.push(spineX + rx, spineY, spineZ + rz);
      uvs.push(j / radial, t);
      colors.push(cTemp.r, cTemp.g, cTemp.b);
    }
  }

  const ring = radial + 1;
  for (let i = 0; i < segments; i++) {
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
 * Generates Zumi's short, thick, curved dusky-violet crystalline horn.
 * Features gentle organic S/arc curvature, flared collar root, subtle crystalline
 * bevel ridges, and vertical gradient vertex colors.
 */
export function createZumiHornGeometry(): THREE.BufferGeometry {
  const segments = 22;
  const radial = 10; // Softly faceted crystal feel (with smooth normals on curved segments)
  const height = 0.44;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const rootCol = new THREE.Color('#3E2C66');
  const midCol = new THREE.Color('#775BAE');
  const tipCol = new THREE.Color('#D3C2F2');
  const temp = new THREE.Color();

  for (let i = 0; i <= segments; i++) {
    const t = clamp01(i / segments);
    // Thick compact base tapering smoothly to a rounded-sharp crystal point
    const flare = Math.exp(-t * 8.0) * 0.025;
    const radius = Math.max(0.008, (0.125 * Math.pow(Math.max(0, 1 - t), 0.72) + flare) * (1 - 0.12 * Math.pow(t, 3)));

    // Gentle upward curve tilting slightly backward & outward/inward hook at tip
    const cx = Math.sin(t * Math.PI * 0.75) * 0.045;
    const cy = t * height;
    const cz = -Math.pow(t, 1.8) * 0.09 + Math.sin(t * Math.PI) * 0.03;

    // Color ramp: dusky violet base → glowing amethyst mid → pale lilac crystal tip
    if (t < 0.5) temp.copy(rootCol).lerp(midCol, t * 2);
    else temp.copy(midCol).lerp(tipCol, (t - 0.5) * 2);

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      // Subtle crystalline ridge modulation + gentle spiral growth rings
      const facet = 1.0 + Math.cos(a * 5 + t * 1.4) * 0.045;
      const ringGroove = 1.0 - Math.pow(Math.sin(t * Math.PI * 4.5), 16) * 0.055 * (1 - t);
      const r = radius * facet * ringGroove;
      // Slightly oval front-to-back cross section
      const px = cx + Math.cos(a) * r * 0.92;
      const pz = cz + Math.sin(a) * r * 1.05;

      positions.push(px, cy, pz);
      uvs.push(j / radial, t);
      colors.push(temp.r, temp.g, temp.b);
    }
  }

  const ring = radial + 1;
  for (let i = 0; i < segments; i++) {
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
 * Generates Zumi's crisp vertical four-point forehead star with concave curved sides,
 * beveled thickness, and a slight spherical bend to hug the forehead cleanly.
 */
export function createFourPointStarGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const topY = 0.185;
  const botY = -0.165;
  const sideX = 0.128;
  const inner = 0.038;

  shape.moveTo(0, topY);
  shape.quadraticCurveTo(inner * 0.65, inner * 0.9, sideX, 0);
  shape.quadraticCurveTo(inner * 0.65, -inner * 0.85, 0, botY);
  shape.quadraticCurveTo(-inner * 0.65, -inner * 0.85, -sideX, 0);
  shape.quadraticCurveTo(-inner * 0.65, inner * 0.9, 0, topY);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });

  geo.center();

  // Subtle gentle curvature matching forehead dome without burying lower tip
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    z -= x * x * 0.24 + y * y * 0.16;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted pointed ear shell with outer fur fullness, gentle forward
 * cupping, and a tapered cat/fox apex matching Zumi's reference silhouette.
 */
export function createSculptedEarGeometry(isInner: boolean): THREE.BufferGeometry {
  const wSeg = 18;
  const hSeg = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const height = isInner ? 0.72 : 0.88;
  const baseWidth = isInner ? 0.34 : 0.48;
  const depthThickness = isInner ? 0.035 : 0.095;

  for (let iy = 0; iy <= hSeg; iy++) {
    const v = clamp01(iy / hSeg); // 0 = base, 1 = tip
    // Graceful pointed silhouette with slight outward roundness near lower half
    const profileW = Math.sin(Math.pow(Math.max(0, 1 - v), 0.78) * Math.PI * 0.5) * (0.95 + 0.16 * Math.sin(v * Math.PI));
    const halfW = Math.max(0.012, baseWidth * profileW);

    for (let ix = 0; ix <= wSeg; ix++) {
      const u = ix / wSeg; // 0..1 across width
      const s = (u - 0.5) * 2; // -1..1

      const x = s * halfW;
      const y = v * height;
      // Cup forward around the center axis so ear feels hollow & sculpted
      const cup = (1 - s * s) * (1 - v * 0.75) * (isInner ? -0.05 : -0.105);
      // Slight rounded thickness curving back on outer ear
      const backCurve = isInner ? 0 : (1 - s * s) * 0.025;
      const z = cup + backCurve + (s * s) * depthThickness * (1 - v * 0.65);

      positions.push(x, y, z);
      uvs.push(u, v);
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a curved outer-ear volume wedge (solid thickness behind inner ear recess)
 * so the ear looks genuinely thick and plush from side and rear views.
 */
export function createEarBackVolumeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(0.46, 0.92, 24, 14);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) + 0.44; // shift base near 0
    let z = pos.getZ(i);

    const t = clamp01(y / 0.92);
    // Flatten front-to-back into thick sculpted ear paddle
    z *= 0.44;
    x *= 1.06 + Math.sin(t * Math.PI) * 0.14;

    // Cup slightly forward on the front side (+Z)
    if (z > 0) {
      const hollow = Math.exp(-Math.pow(x / 0.30, 2)) * (1 - t * 0.65);
      z -= hollow * 0.135;
    } else {
      // Gentle convex arch on back of ear
      z -= Math.sin(t * Math.PI) * 0.055;
    }

    // Slight natural outward flare near tip
    x += t * t * 0.05;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a partial curved spherical shell for eyelids that hugs the eyeball cleanly
 * without intersecting the cornea or leaving gaps.
 */
export function createEyelidShellGeometry(radius: number, isUpper: boolean): THREE.BufferGeometry {
  const phiStart = Math.PI * 0.05;
  const phiLength = Math.PI * 0.90;
  const thetaStart = isUpper ? 0.08 : Math.PI * 0.56;
  const thetaLength = isUpper ? Math.PI * 0.46 : Math.PI * 0.38;

  const geo = new THREE.SphereGeometry(radius, 32, 18, phiStart, phiLength, thetaStart, thetaLength);
  geo.rotateY(0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved almond-shaped upper lash/eyeliner ribbon hugging the eyeball curve.
 */
export function createUpperLashGeometry(radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = clamp01(i / steps); // 0 = inner corner, 1 = outer winged corner
    const angleH = THREE.MathUtils.lerp(-0.88, 0.96, t);
    // Arch tightly hugs upper eyeball curvature with soft outer sideways wing
    const archY = Math.sin(t * Math.PI) * 0.175 + Math.pow(t, 4) * 0.045 - 0.02;
    const wingOut = Math.pow(Math.max(0, t - 0.78) / 0.22, 2) * 0.042;
    const r = radius + 0.008;
    const x = Math.sin(angleH) * r + wingOut;
    const z = Math.cos(angleH) * r - wingOut * 0.65;
    pts.push(new THREE.Vector3(x, archY, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.021, 10, false);

  // Taper tube cleanly at inner corner and thicken softly in the middle + outer flick
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) {
    const t = clamp01(i / 24);
    const center = curve.getPoint(t);
    const scale = 0.42 + Math.sin(Math.pow(t, 0.75) * Math.PI) * 0.72 + Math.pow(t, 5) * 0.18;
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
