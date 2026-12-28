import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/**
 * YOUNG LION-TIGER HYBRID SKULL — SILHOUETTE REWORK (V5, BARE CLAY)
 *
 * Designed specifically to BREAK the oval/egg silhouette from every angle:
 *  - FRONT: Broad flat-arched upper skull, wide strong temples, controlled
 *    full cheeks, distinct soft mandibular corners (gonial angles), and a
 *    broad softly squared chin (zero egg/oval outline).
 *  - SIDE: Substantial compact cranium (shortened rear occiput), flatter
 *    crown table, readable forehead stop, developed boxy feline muzzle,
 *    and defined horizontal lower jawline meeting a visible mandibular angle.
 *  - 3/4: Upper skull, cheeks, muzzle, and jaw read clearly as distinct
 *    anatomical regions with juvenile big-cat softness.
 */
interface SkullStation {
  z: number;
  width: number;      // mid-cheek half-width
  topWidth: number;   // strong upper skull / temple half-width
  jawWidth: number;   // mandibular corner / chin half-width
  topY: number;       // crown / bridge ceiling
  botY: number;       // lower jawline / chin floor
  cheekY: number;     // cheek mass vertical center
  flatTop: number;    // flat-arched broad crown strength
  flatChin: number;   // softly squared chin / jawline bottom strength
}

// V6 Volume & Proportion Correction (preserves V5 non-oval broad cub architecture):
//  - Restored substantial curved crown (topY 0.92–0.99, gentler flatTop 0.30–0.36)
//  - Restored full rear cranium / occipital vault (z: -0.92 → -0.82 → -0.60)
//  - Restored deeper lower skull & mandibular volume (botY -0.60..-0.65, gentler flatChin)
const STATIONS: SkullStation[] = [
  // Full, naturally rounded occipital back (smooth crown-to-rear transition!)
  { z: -0.92, width: 0.14, topWidth: 0.11, jawWidth: 0.10, topY: 0.28, botY: -0.08, cheekY: 0.08, flatTop: 0.08, flatChin: 0.08 },
  { z: -0.82, width: 0.50, topWidth: 0.42, jawWidth: 0.38, topY: 0.64, botY: -0.34, cheekY: 0.06, flatTop: 0.18, flatChin: 0.18 },
  { z: -0.60, width: 0.80, topWidth: 0.70, jawWidth: 0.62, topY: 0.88, botY: -0.50, cheekY: 0.02, flatTop: 0.28, flatChin: 0.26 },
  // Broad substantial cranial vault & restored mandibular angle depth
  { z: -0.32, width: 0.94, topWidth: 0.84, jawWidth: 0.76, topY: 0.97, botY: -0.60, cheekY: -0.02, flatTop: 0.34, flatChin: 0.36 },
  // Widest regal temples + full controlled cheeks + deep strong lower jaw
  { z: -0.02, width: 0.98, topWidth: 0.87, jawWidth: 0.79, topY: 0.99, botY: -0.64, cheekY: -0.06, flatTop: 0.36, flatChin: 0.40 },
  { z: 0.26,  width: 0.95, topWidth: 0.84, jawWidth: 0.76, topY: 0.92, botY: -0.63, cheekY: -0.10, flatTop: 0.34, flatChin: 0.40 },
  // Clear forehead stop curving naturally down into broad nasal bridge
  { z: 0.48,  width: 0.84, topWidth: 0.72, jawWidth: 0.68, topY: 0.72, botY: -0.58, cheekY: -0.14, flatTop: 0.28, flatChin: 0.38 },
  // Orbital region stepping clearly into developed muzzle box
  { z: 0.66,  width: 0.70, topWidth: 0.52, jawWidth: 0.59, topY: 0.42, botY: -0.53, cheekY: -0.17, flatTop: 0.22, flatChin: 0.36 },
  // Developed boxy feline muzzle root
  { z: 0.80,  width: 0.58, topWidth: 0.44, jawWidth: 0.50, topY: 0.25, botY: -0.49, cheekY: -0.18, flatTop: 0.26, flatChin: 0.40 },
  // Broad blunt forward-projecting big-cat muzzle block
  { z: 0.93,  width: 0.50, topWidth: 0.39, jawWidth: 0.43, topY: 0.16, botY: -0.45, cheekY: -0.18, flatTop: 0.28, flatChin: 0.42 },
  { z: 1.00,  width: 0.38, topWidth: 0.30, jawWidth: 0.33, topY: 0.05, botY: -0.38, cheekY: -0.16, flatTop: 0.24, flatChin: 0.36 },
  { z: 1.028, width: 0.12, topWidth: 0.10, jawWidth: 0.10, topY: -0.07, botY: -0.26, cheekY: -0.15, flatTop: 0.12, flatChin: 0.18 },
];

function sampleStation(u: number): SkullStation {
  const cu = clamp01(u);
  const n = STATIONS.length - 1;
  const scaled = cu * n;
  const idx = Math.min(n - 1, Math.floor(scaled));
  const f = scaled - idx;

  const p0 = STATIONS[Math.max(0, idx - 1)];
  const p1 = STATIONS[idx];
  const p2 = STATIONS[idx + 1];
  const p3 = STATIONS[Math.min(n, idx + 2)];

  const cr = (a: number, b: number, c: number, d: number, t: number) => {
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * b +
        (-a + c) * t +
        (2 * a - 5 * b + 4 * c - d) * t2 +
        (-a + 3 * b - 3 * c + d) * t3)
    );
  };

  return {
    z: cr(p0.z, p1.z, p2.z, p3.z, f),
    width: Math.max(0.06, cr(p0.width, p1.width, p2.width, p3.width, f)),
    topWidth: Math.max(0.05, cr(p0.topWidth, p1.topWidth, p2.topWidth, p3.topWidth, f)),
    jawWidth: Math.max(0.05, cr(p0.jawWidth, p1.jawWidth, p2.jawWidth, p3.jawWidth, f)),
    topY: cr(p0.topY, p1.topY, p2.topY, p3.topY, f),
    botY: cr(p0.botY, p1.botY, p2.botY, p3.botY, f),
    cheekY: cr(p0.cheekY, p1.cheekY, p2.cheekY, p3.cheekY, f),
    flatTop: clamp01(cr(p0.flatTop, p1.flatTop, p2.flatTop, p3.flatTop, f)),
    flatChin: clamp01(cr(p0.flatChin, p1.flatChin, p2.flatChin, p3.flatChin, f)),
  };
}

// Smooth C² soft-box shaping — creates crisp flat planes & soft corners WITHOUT sharp crease artifacts!
const softSquare = (t: number, amount: number) => t + amount * t * (1 - t * t);

export function createKenRegalSkullGeometry(): THREE.BufferGeometry {
  const ringCount = 72;
  const radialCount = 76;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= ringCount; i++) {
    const u = i / ringCount;
    const st = sampleStation(u);
    const midY = (st.topY + st.botY) * 0.5;
    const halfH = Math.max(0.02, (st.topY - st.botY) * 0.5);

    // Stronger softly-squared big-cat architecture (breaks egg/oval contour immediately!)
    const sqX = 0.24 + 0.14 * smoothstep(0.55, 0.92, st.z);
    const sqY = 0.22 + 0.12 * smoothstep(0.50, 0.90, st.z);

    for (let j = 0; j <= radialCount; j++) {
      const v = j / radialCount;
      const theta = v * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const sx = softSquare(cosT, sqX);
      const sy = softSquare(sinT, sqY);

      // Explicit anatomical width regions: broad temples (top), full cheek (mid), distinct jaw (bottom)
      let baseW = st.width;
      if (sinT >= 0) {
        // Strong temple width staying wide right up toward upper corners
        baseW = THREE.MathUtils.lerp(st.width, st.topWidth, smoothstep(0.25, 0.96, sinT));
      } else {
        // Subtle inward step from cheek to jaw corner, then holding wide into squared chin
        baseW = THREE.MathUtils.lerp(st.width, st.jawWidth, smoothstep(-0.08, -0.78, sinT));
      }

      let x = sx * baseW;
      let y = midY + sy * halfH;
      let z = st.z;

      // 1. Naturally curved, substantial crown (gentler flattening keeps volume!)
      if (sinT > 0.25) {
        y -= Math.pow(sinT, 2.2) * st.flatTop * 0.036;
      }

      // 2. Substantial, softly rounded jawline & chin (defined without looking box-flat!)
      if (sinT < -0.25) {
        y += Math.pow(Math.abs(sinT), 2.2) * st.flatChin * 0.042;
      }

      // 3. Controlled full feline cheek cushion (clearly separated above mandibular corner)
      const cheekMask =
        Math.exp(-Math.pow((y - st.cheekY) / 0.20, 2)) *
        Math.pow(Math.abs(cosT), 1.8) *
        smoothstep(-0.40, 0.05, st.z) *
        (1 - smoothstep(0.50, 0.80, st.z));
      x += Math.sign(cosT) * cheekMask * 0.055;

      // 4. Subtle transition tuck between cheek cushion & mandibular corner (separates 3 regions!)
      const jawBreakMask =
        Math.exp(-Math.pow((y + 0.30) / 0.11, 2)) *
        Math.pow(Math.abs(cosT), 1.8) *
        smoothstep(-0.32, 0.02, st.z) *
        (1 - smoothstep(0.45, 0.72, st.z));
      x -= Math.sign(cosT) * jawBreakMask * 0.042;

      // 5. Distinct soft mandibular corner volume (positioned at restored deeper jaw)
      const gonialMask =
        Math.exp(-Math.pow((y + 0.50) / 0.13, 2)) *
        Math.exp(-Math.pow((Math.abs(cosT) - 0.70) / 0.22, 2)) *
        smoothstep(-0.42, -0.06, st.z) *
        (1 - smoothstep(0.35, 0.65, st.z));
      x += Math.sign(x) * gonialMask * 0.046;

      // 6. Strong subtle brow shelves + glabella dip
      if (st.z > 0.28 && st.z < 0.78 && sinT > 0.12) {
        const browZ = Math.exp(-Math.pow((st.z - 0.56) / 0.16, 2));
        const ax = Math.abs(x);
        const browPeak = Math.exp(-Math.pow((ax - 0.38) / 0.22, 2));
        const glabella = Math.exp(-Math.pow(ax / 0.16, 2));
        const upperMask = smoothstep(0.12, 0.62, sinT);
        z += browZ * browPeak * upperMask * 0.058;
        y += browZ * browPeak * upperMask * 0.028;
        z -= browZ * glabella * upperMask * 0.024;
      }

      // 7. Wide-set softly recessed orbital sockets
      if (st.z > 0.34 && st.z < 0.80) {
        const ax = Math.abs(x);
        const orbZ = Math.exp(-Math.pow((st.z - 0.60) / 0.15, 2));
        const orbCenterY = 0.09 + (ax - 0.42) * 0.12;
        const orbY = Math.exp(-Math.pow((y - orbCenterY) / 0.16, 2));
        const orbX = Math.exp(-Math.pow((ax - 0.44) / 0.20, 2));
        const socket = orbZ * orbY * orbX;
        z -= socket * 0.12;
        x -= Math.sign(x) * socket * 0.024;
      }

      // 8. Broad visible nasal bridge descending from forehead stop to blunt muzzle
      if (st.z > 0.50 && st.z < 0.99 && sinT > 0.15) {
        const bridgeZ = smoothstep(0.50, 0.70, st.z) * (1 - smoothstep(0.92, 1.00, st.z));
        const bridgeX = Math.exp(-Math.pow(Math.abs(x) / 0.24, 2));
        y += bridgeZ * bridgeX * 0.055 * smoothstep(0.15, 0.70, sinT);
      }

      // 9. Substantial paired whisker-pad cushions + crisp philtrum cleft
      if (st.z > 0.70 && st.z < 1.02) {
        const ax = Math.abs(x);
        const padZ = Math.exp(-Math.pow((st.z - 0.92) / 0.11, 2));
        const padY = Math.exp(-Math.pow((y + 0.17) / 0.135, 2));
        const padX = Math.exp(-Math.pow((ax - 0.22) / 0.14, 2));
        z += padZ * padY * padX * 0.075;
        x += Math.sign(x) * padZ * padY * padX * 0.045;

        const philX = Math.exp(-Math.pow(ax / 0.062, 2));
        z -= padZ * padY * philX * 0.032;
      }

      // 10. Broad flat-blunt chin pad
      if (sinT < -0.45 && st.z > 0.62 && st.z < 1.00) {
        const chinZ = Math.exp(-Math.pow((st.z - 0.88) / 0.14, 2));
        const chinX = Math.exp(-Math.pow(Math.abs(x) / 0.28, 2));
        y -= chinZ * chinX * 0.028;
        z += chinZ * chinX * 0.024;
      }

      positions.push(x, y, z);
      uvs.push(v, u);
    }
  }

  const stride = radialCount + 1;
  for (let i = 0; i < ringCount; i++) {
    for (let j = 0; j < radialCount; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Watertight REAR occiput pole cap (outward -Z normal)
  const rearCenterIdx = positions.length / 3;
  const stRear = sampleStation(0);
  positions.push(0, (stRear.topY + stRear.botY) * 0.5, stRear.z - 0.012);
  uvs.push(0.5, 0);
  for (let j = 0; j < radialCount; j++) {
    indices.push(rearCenterIdx, j + 1, j);
  }

  // Watertight FRONT blunt muzzle pole cap (outward +Z normal)
  const frontCenterIdx = positions.length / 3;
  const stFront = sampleStation(1);
  positions.push(0, (stFront.topY + stFront.botY) * 0.5, stFront.z + 0.010);
  uvs.push(0.5, 1);
  const lastRingStart = ringCount * stride;
  for (let j = 0; j < radialCount; j++) {
    indices.push(frontCenterIdx, lastRingStart + j, lastRingStart + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Verify outward normals mathematically
  const pAttr = geo.attributes.position as THREE.BufferAttribute;
  const nAttr = geo.attributes.normal as THREE.BufferAttribute;
  let outwardDot = 0;
  for (let i = 0; i < pAttr.count; i += 8) {
    outwardDot +=
      pAttr.getX(i) * nAttr.getX(i) +
      pAttr.getY(i) * nAttr.getY(i) +
      pAttr.getZ(i) * nAttr.getZ(i);
  }
  if (outwardDot < 0) {
    const idx = geo.index!;
    for (let i = 0; i < idx.count; i += 3) {
      const tmp = idx.getX(i + 1);
      idx.setX(i + 1, idx.getX(i + 2));
      idx.setX(i + 2, tmp);
    }
    idx.needsUpdate = true;
    geo.computeVertexNormals();
  }

  return geo;
}
