import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createKenV1IrisTexture } from './kenIrisTexture';

interface KenFacialEyesProps {
  visible?: boolean;
}

const EYE_RADIUS = 0.228;

/**
 * Curved almond-shaped feline eyeliner/lid rim hugging the eyeball sphere.
 */
function createAlmondLidRimGeometry(radius: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angleH = THREE.MathUtils.lerp(-0.84, 0.92, t);
    // Almond feline arch with subtly angular upward outer corner
    const archY = Math.sin(t * Math.PI) * 0.095 + THREE.MathUtils.lerp(-0.025, 0.042, t);
    const wing = Math.pow(Math.max(0, t - 0.78) / 0.22, 1.6) * 0.036;
    const r = radius + 0.008;
    pts.push(new THREE.Vector3(Math.sin(angleH) * r + wing, archY, Math.cos(angleH) * r - wing * 0.65));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.016, 10, false);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const center = curve.getPoint(t);
    const scale = 0.45 + Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.68 + Math.pow(t, 4) * 0.16;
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
 * Ken Facial Features V1 — Eyes.
 * Seated symmetrically inside V4's recessed orbital sockets.
 * Almond-shaped with slightly angular outer corners, deep violet irises,
 * controlled electric-violet glow, dark pupils, glossy corneal depth,
 * and neutral clay-toned sculpted eyelids blending into the bare V4 skull.
 */
export function KenFacialEyes({ visible = true }: KenFacialEyesProps) {
  const { eyeTex, upperLidGeo, lowerLidGeo, rimGeo } = useMemo(() => {
    const eyeTex = createKenV1IrisTexture();
    const upperLidGeo = new THREE.SphereGeometry(
      EYE_RADIUS + 0.014,
      32,
      18,
      Math.PI * 0.04,
      Math.PI * 0.92,
      0.04,
      Math.PI * 0.45
    );
    const lowerLidGeo = new THREE.SphereGeometry(
      EYE_RADIUS + 0.012,
      32,
      16,
      Math.PI * 0.06,
      Math.PI * 0.88,
      Math.PI * 0.57,
      Math.PI * 0.38
    );
    const rimGeo = createAlmondLidRimGeometry(EYE_RADIUS + 0.008);
    return { eyeTex, upperLidGeo, lowerLidGeo, rimGeo };
  }, []);

  useEffect(() => {
    return () => {
      eyeTex.dispose();
      upperLidGeo.dispose();
      lowerLidGeo.dispose();
      rimGeo.dispose();
    };
  }, [eyeTex, upperLidGeo, lowerLidGeo, rimGeo]);

  if (!visible) return null;

  const renderEye = (side: -1 | 1) => (
    <group
      key={side}
      name={side === -1 ? 'KenV1EyeLeft' : 'KenV1EyeRight'}
      position={[side * 0.395, 0.14, 0.655]}
      rotation={[0.04, side * 0.34, side * 0.085]}
      scale={[1.10, 0.88, 0.92]}
    >
      {/* Eyeball rotated so UV u=0.5 (iris) faces forward (+Z) */}
      <mesh rotation={[0, -Math.PI / 2, 0]} castShadow>
        <sphereGeometry args={[EYE_RADIUS, 36, 28]} />
        <meshPhysicalMaterial
          map={eyeTex}
          emissiveMap={eyeTex}
          emissive="#7A45E8"
          emissiveIntensity={0.34}
          roughness={0.14}
          metalness={0.0}
          clearcoat={0.92}
          clearcoatRoughness={0.05}
          reflectivity={0.85}
        />
      </mesh>

      {/* Glossy wet cornea shell */}
      <mesh>
        <sphereGeometry args={[EYE_RADIUS + 0.007, 28, 22]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.10}
          roughness={0.03}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          depthWrite={false}
        />
      </mesh>

      {/* Crisp 3D specular highlight */}
      <mesh position={[-0.052, 0.052, EYE_RADIUS - 0.008]}>
        <sphereGeometry args={[0.024, 12, 10]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>

      {/* Sculpted upper eyelid blending into bare grey clay skull */}
      <group rotation={[-0.48, 0, side * 0.04]}>
        <mesh geometry={upperLidGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#83868D" roughness={0.82} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Subtle dark charcoal-violet upper lash line defining the almond shape */}
      <group position={[0, 0.056, -0.008]} rotation={[-0.10, 0, side * 0.04]} scale={[side, 1, 1]}>
        <mesh geometry={rimGeo}>
          <meshStandardMaterial color="#241D2E" roughness={0.58} />
        </mesh>
      </group>

      {/* Sculpted lower eyelid rim */}
      <group rotation={[0.24, 0, side * -0.02]}>
        <mesh geometry={lowerLidGeo} receiveShadow>
          <meshStandardMaterial color="#868990" roughness={0.82} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group name="KenFacialEyesV1">
      {renderEye(-1)}
      {renderEye(1)}
    </group>
  );
}
