import * as THREE from 'three';

/**
 * Shared procedural sculpting helpers for Ken's obsidian fur locks,
 * ears, bangs, cheek ruffs, and celestial star markings.
 */

export interface FurLockOptions {
  length: number;
  baseWidth: number;
  baseThickness: number;
  bendX?: number;      // lateral sweep (+ outward)
  bendZ?: number;      // forward/back curve (- backward)
  bendY?: number;      // extra vertical arch
  tipPinch?: number;   // 0.01 = razor tip, 0.08 = soft plume tip
  twist?: number;      // subtle organic twist along length
  ridgeAmp?: number;   // longitudinal soft fur ridge depth
  lengthSegs?: number;
  radialSegs?: number;
}

/**
 * Builds a smooth, curved, organically tapered fur lock BufferGeometry
 * pointing along +Y from y=0 (root) to y=length (tip).
 * Uses safe Math.max clamps so normals never produce NaN.
 */
export function createCurvedFurLockGeometry({
  length,
  baseWidth,
  baseThickness,
  bendX = 0,
  bendZ = -0.15,
  bendY = 0,
  tipPinch = 0.02,
  twist = 0.0,
  ridgeAmp = 0.08,
  lengthSegs = 16,
  radialSegs = 14,
}: FurLockOptions): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    // Slight plush fullness near base-mid, gracefully tapering to sculpted tip
    const fullness = Math.sin(Math.pow(Math.max(0, 1 - t), 0.72) * Math.PI * 0.5);
    const w = Math.max(0.002, baseWidth * THREE.MathUtils.lerp(tipPinch, 1.0, fullness) * (1 + Math.sin(t * Math.PI) * 0.14));
    const th = Math.max(0.002, baseThickness * THREE.MathUtils.lerp(tipPinch, 1.0, fullness));

    // Smooth parabolic spine curve
    const cx = bendX * t * t;
    const cz = bendZ * t * t;
    const cy = length * t + bendY * Math.sin(t * Math.PI);
    const angTwist = twist * t;
    const cosTw = Math.cos(angTwist);
    const sinTw = Math.sin(angTwist);

    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const theta = v * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);

      // Gentle fur-blade diamond softness (flatter back-to-front than round cone)
      const ridge = 1 + ridgeAmp * Math.cos(theta * 2) * (1 - t * 0.6);
      const lx = ct * w * ridge;
      const lz = st * th * (st > 0 ? 1.05 : 0.85);

      const rx = lx * cosTw - lz * sinTw;
      const rz = lx * sinTw + lz * cosTw;

      positions.push(cx + rx, cy, cz + rz);
      uvs.push(v, t);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Outward CCW winding: (b - a) x (d - a) points outward away from the lock spine!
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Cap root and tip cleanly (outward normals)
  const rootCenter = positions.length / 3;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(rootCenter, j + 1, j);
  }

  const tipCenter = positions.length / 3;
  positions.push(bendX, length, bendZ);
  uvs.push(0.5, 1);
  const tipRing = lengthSegs * stride;
  for (let j = 0; j < radialSegs; j++) {
    indices.push(tipCenter, tipRing + j, tipRing + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sleek, curved 4-point celestial star marking that conforms gently
 * to the skull's curved temple/cheek surface.
 */
export function createFourPointStarGeometry(
  outerY: number,
  outerX: number,
  innerR: number,
  thickness = 0.012,
  wrapCurvature = 0.35
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const pts: Array<[number, number]> = [
    [0, outerY],
    [innerR, innerR],
    [outerX, 0],
    [innerR, -innerR],
    [0, -outerY],
    [-innerR, -innerR],
    [-outerX, 0],
    [-innerR, innerR],
  ];
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.center();

  // Gently curve backward to hug the skull's temple/cheek silhouette
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - (x * x + y * y) * wrapCurvature);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a smooth spherical eyelid shell covering part of a solid 3D eyeball
 * (same proven artifact-free technique as Zumi's approved eyes, adapted for Ken's
 * narrow sharp feline eye shape).
 */
export function createKenEyelidShellGeometry(
  radius: number,
  isUpper: boolean
): THREE.BufferGeometry {
  const phiStart = isUpper ? Math.PI * 0.08 : Math.PI * 1.12;
  const phiLength = isUpper ? Math.PI * 0.84 : Math.PI * 0.76;
  const thetaStart = isUpper ? Math.PI * 0.0 : Math.PI * 0.56;
  const thetaLength = isUpper ? Math.PI * 0.49 : Math.PI * 0.44;
  // Build full front hemisphere cap and rotate cleanly around X for blink
  const geo = new THREE.SphereGeometry(
    radius,
    36,
    24,
    phiStart,
    phiLength,
    thetaStart,
    thetaLength
  );
  geo.computeVertexNormals();
  return geo;
}
