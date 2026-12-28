import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Zumi's squat, pear-shaped, plush seated torso.
 * Local origin sits at the floor base (y = 0), rising to neck socket around y = 1.04.
 * Designed so the approved ZumiHead sits naturally right into the neck/shoulder taper.
 */
export function createZumiTorsoGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 56, 44);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const deepIndigo = new THREE.Color('#211735');
  const richPlum = new THREE.Color('#2F224A');
  const softViolet = new THREE.Color('#47356C');
  const paleBelly = new THREE.Color('#D5C8EC');
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const t = clamp01((y + 1) * 0.5); // 0 = bottom, 1 = top neck

    // Pear-shaped profile: full wide seated hips tapering gently to plush shoulders/neck
    const widthProfile = THREE.MathUtils.lerp(1.16, 0.62, Math.pow(t, 1.35)) + Math.sin(t * Math.PI) * 0.14;
    const depthProfile = THREE.MathUtils.lerp(1.12, 0.66, Math.pow(t, 1.25)) + Math.sin(t * Math.PI) * 0.10;

    x *= 0.64 * widthProfile;
    z *= 0.66 * depthProfile;
    y = (y + 1) * 0.52; // maps [-1, 1] -> [0, 1.04]

    // Flatten bottom gently so Zumi rests firmly on the floor
    if (y < 0.14) {
      const flatMask = smoothstep(0.14, 0.0, y);
      y = THREE.MathUtils.lerp(y, 0.02, flatMask * 0.68);
    }

    // Soft plump lower back / haunch volume for cute seated silhouette
    if (z < 0) {
      const rump = Math.exp(-Math.pow((t - 0.34) / 0.28, 2));
      z -= rump * smoothstep(0, -0.45, z) * 0.16;
    }

    // Gentle forward rounded chest fullness
    if (z > 0) {
      const chest = Math.exp(-Math.pow((t - 0.58) / 0.26, 2));
      z += chest * smoothstep(0, 0.45, z) * 0.08;
    }

    // Soft organic thigh swell around lower sides
    const haunch = Math.exp(-Math.pow((t - 0.32) / 0.24, 2)) * smoothstep(0.18, 0.65, Math.abs(x));
    x += Math.sign(x) * haunch * 0.11;

    pos.setXYZ(i, x, y, z);

    // Rich dark indigo-plum coat with subtle violet lit upper back & soft lilac inner belly peek
    const topShade = smoothstep(0.05, 0.88, t);
    temp.copy(deepIndigo).lerp(richPlum, topShade * 0.72);

    const shoulderSheen = smoothstep(0.45, 0.85, t) * (1 - smoothstep(0.0, 0.55, Math.abs(x)));
    temp.lerp(softViolet, shoulderSheen * 0.22);

    // Very soft pale lilac lower belly patch tucked beneath the chest ruff
    const frontMask = smoothstep(0.15, 0.45, z);
    const bellyX = 1 - smoothstep(0.14, 0.38, Math.abs(x));
    const bellyY = Math.exp(-Math.pow((t - 0.36) / 0.24, 2));
    temp.lerp(paleBelly, frontMask * bellyX * bellyY * 0.48);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;

    uv.setXY(i, uv.getX(i) * 2.0, uv.getY(i) * 1.8);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organic tapered leg loft (never a plain cylinder).
 * Origin at hip/shoulder pivot (y = 0), extending downward to ankle/paw (y = -length).
 */
export function createZumiLegGeometry(
  length: number,
  topRadius: number,
  bottomRadius: number,
  forwardCurve: number
): THREE.BufferGeometry {
  const segs = 16;
  const radial = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = clamp01(i / segs); // 0 = top shoulder/hip, 1 = bottom ankle
    // Soft dome taper at top root so hip/shoulder blends cleanly inside torso with zero open-cap lip
    const topCap = t < 0.15 ? 0.55 + 0.45 * smoothstep(0, 0.15, t) : 1;
    const bulge = Math.sin(t * Math.PI) * 0.04;
    const r = (THREE.MathUtils.lerp(topRadius, bottomRadius, Math.pow(t, 0.8)) + bulge) * topCap;
    const y = -t * length;
    const z = Math.sin(t * Math.PI * 0.85) * forwardCurve;

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const x = Math.cos(a) * r * 0.96;
      const pz = z + Math.sin(a) * r * 1.06;
      positions.push(x, y, pz);
      uvs.push(j / radial, t);
    }
  }

  const ring = radial + 1;
  for (let i = 0; i < segs; i++) {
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Rounded plush paw cushion with flattened sole and slightly broader toe fan.
 */
export function createZumiPawGeometry(width: number, height: number, length: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 28, 22);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Widen slightly toward front toes (+Z)
    const toeFan = z > 0 ? 1.0 + z * 0.18 : 0.92;
    x *= width * toeFan;
    z *= length;
    y *= height;

    // Flatten bottom sole cleanly
    if (y < -height * 0.25) {
      y = THREE.MathUtils.lerp(y, -height * 0.56, 0.72);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Crisp beveled five-point star geometry (used for gold collar pendant and tail stars).
 */
export function createFivePointStarGeometry(
  outerR: number,
  innerR: number,
  depth: number,
  bevelSize = 0.012
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize: bevelSize * 0.85,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates Zumi's enormous curved plume tail core using a custom variable-radius
 * lofted curve with real 3D volume and vertex-colored indigo-plum -> lilac-white crescent.
 * Root starts near (0, 0, 0), curving sweeping back (-Z), dramatically UP (+Y),
 * and curling forward at the lush tip!
 */
export interface TailBuildResult {
  geometry: THREE.BufferGeometry;
  curve: THREE.CatmullRomCurve3;
  radiusAt: (t: number) => number;
}

export function createZumiTailCoreGeometry(): TailBuildResult {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.04, 0.0),       // base tucked inside rump
    new THREE.Vector3(0.18, 0.08, -0.44),    // sweeps back and slightly right
    new THREE.Vector3(0.56, 0.36, -0.82),    // curves boldly outward (+X) so it reads in Front view too!
    new THREE.Vector3(0.84, 0.90, -0.96),    // tall oversized plush peak arch
    new THREE.Vector3(0.86, 1.38, -0.74),    // curls gracefully over
    new THREE.Vector3(0.68, 1.50, -0.34),    // high crest tip hook
    new THREE.Vector3(0.46, 1.28, -0.14),    // tapered curled tip end
  ]);

  // Fluffy oversized volume profile: slender root -> huge plush mid/upper curve -> sharp curling tip
  const radiusAt = (t: number) => {
    const tc = clamp01(t);
    const body = Math.sin(Math.pow(tc, 0.62) * Math.PI) * 0.43 + 0.12 * (1 - tc);
    const tipPinch = tc > 0.84 ? Math.pow(Math.max(0, 1 - (tc - 0.84) / 0.16), 0.72) : 1;
    return Math.max(0.025, body * tipPinch);
  };

  const segments = 60;
  const radial = 28;
  const frames = curve.computeFrenetFrames(segments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const darkIndigo = new THREE.Color('#211735');
  const midPlum = new THREE.Color('#39285B');
  const dustyViolet = new THREE.Color('#745CA6');
  const paleLilac = new THREE.Color('#ECE3FA');
  const temp = new THREE.Color();

  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = clamp01(i / segments);
    const center = curve.getPointAt(t);
    const rBase = radiusAt(t);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);

      // Smooth plush oval cross section (reduced high-frequency lobe to prevent blocky patch shading)
      const lobe = 1.0 + Math.cos(a * 4 + t * 2.5) * 0.022 * Math.sin(t * Math.PI);
      const rx = cosA * rBase * 0.90 * lobe;
      const ry = sinA * rBase * 1.08 * lobe;

      p.copy(center)
        .addScaledVector(normal, rx)
        .addScaledVector(binormal, ry);

      // Compute direction relative to curve center in world space for crescent color mask
      n.copy(p).sub(center).normalize();

      // Smooth soft-jagged pale lilac-white crescent along upper/front edge and curling tip
      const jag = Math.sin(t * 16) * 0.09 + Math.cos(t * 9) * 0.05;
      const upperMask = smoothstep(0.08 + jag, 0.48 + jag, n.y * 0.85 + n.z * 0.25);
      const tipMask = smoothstep(0.64, 0.84, t);
      const crescentMask = clamp01(Math.max(upperMask * smoothstep(0.22, 0.44, t), tipMask));

      temp.copy(darkIndigo).lerp(midPlum, smoothstep(0.06, 0.52, t) * 0.65);
      const bandMask = smoothstep(0.10, 0.46, crescentMask) * (1 - smoothstep(0.56, 0.92, crescentMask));
      temp.lerp(dustyViolet, bandMask * 0.55);
      temp.lerp(paleLilac, smoothstep(0.28, 0.78, crescentMask));

      positions.push(p.x, p.y, p.z);
      uvs.push(j / radial, t * 2.5);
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

  return { geometry: geo, curve, radiusAt };
}
