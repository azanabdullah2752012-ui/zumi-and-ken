import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createFivePointStarGeometry,
  createZumiTailCoreGeometry,
} from '../../shared/geometry/bodySculptUtils';
import { createFurTuftGeometry } from '../../shared/geometry/sculptUtils';

interface ZumiTailProps {
  visible: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

interface PlumeSpec {
  t: number;
  offset: [number, number, number];
  rot: [number, number, number];
  length: number;
  width: number;
  thickness: number;
  baseColor: string;
  tipColor: string;
}

/**
 * Layered jagged pale lilac-white crescent plumes along the upper edge and tip,
 * plus deep indigo underside fluff locks so the oversized tail silhouette is lush
 * and sculpted from every angle.
 */
const TAIL_PLUMES: PlumeSpec[] = [
  // Pale lilac-white jagged upper crest plumes sweeping upward & curling forward
  { t: 0.36, offset: [0.02, 0.26, 0.12], rot: [-0.28, 0.0, 0.12], length: 0.50, width: 0.22, thickness: 0.12, baseColor: '#B5A4DC', tipColor: '#F3EEFC' },
  { t: 0.48, offset: [0.04, 0.30, 0.14], rot: [-0.08, 0.06, -0.04], length: 0.60, width: 0.26, thickness: 0.14, baseColor: '#C4B6E4', tipColor: '#F6F2FE' },
  { t: 0.60, offset: [0.04, 0.32, 0.12], rot: [0.28, 0.12, -0.10], length: 0.64, width: 0.28, thickness: 0.14, baseColor: '#D0C2EB', tipColor: '#F8F4FF' },
  { t: 0.72, offset: [0.02, 0.24, 0.12], rot: [0.92, 0.16, -0.12], length: 0.58, width: 0.26, thickness: 0.13, baseColor: '#D9CCEF', tipColor: '#FAF7FF' },
  { t: 0.84, offset: [0.0, 0.14, 0.10], rot: [1.58, 0.12, -0.08], length: 0.48, width: 0.22, thickness: 0.115, baseColor: '#E3D9F5', tipColor: '#FFFFFF' },

  // Gentle side-fanning lilac tufts framing the upper crescent edge
  { t: 0.52, offset: [-0.22, 0.20, 0.04], rot: [-0.1, 0.2, 0.48], length: 0.44, width: 0.20, thickness: 0.11, baseColor: '#A28FCF', tipColor: '#EDE5FA' },
  { t: 0.56, offset: [0.24, 0.20, 0.04], rot: [-0.1, -0.2, -0.48], length: 0.44, width: 0.20, thickness: 0.11, baseColor: '#A28FCF', tipColor: '#EDE5FA' },
  { t: 0.68, offset: [-0.22, 0.16, 0.06], rot: [0.55, 0.18, 0.42], length: 0.46, width: 0.20, thickness: 0.11, baseColor: '#C1B3E2', tipColor: '#F3EEFC' },
  { t: 0.72, offset: [0.22, 0.16, 0.06], rot: [0.55, -0.18, -0.42], length: 0.46, width: 0.20, thickness: 0.11, baseColor: '#C1B3E2', tipColor: '#F3EEFC' },
];

export function ZumiTail({
  visible,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiTailProps) {
  const { tailCore, plumeGeos, tailStarGeo } = useMemo(() => {
    const core = createZumiTailCoreGeometry();
    const geos = TAIL_PLUMES.map((p) =>
      createFurTuftGeometry({
        length: p.length,
        width: p.width,
        thickness: p.thickness,
        curveY: 0.04,
        curveZ: 0.08,
        baseColor: p.baseColor,
        tipColor: p.tipColor,
        ridgeSharpness: 0.26,
      })
    );
    const star = createFivePointStarGeometry(0.115, 0.052, 0.024, 0.008);
    return { tailCore: core, plumeGeos: geos, tailStarGeo: star };
  }, []);

  useEffect(() => {
    return () => {
      tailCore.geometry.dispose();
      plumeGeos.forEach((g) => g.dispose());
      tailStarGeo.dispose();
    };
  }, [tailCore, plumeGeos, tailStarGeo]);

  if (!visible) return null;

  // Embedded pale five-point stars placed dynamically on the outer curved surface of the tail
  const starPlacements = useMemo(() => {
    const specs: { t: number; dir: [number, number, number]; rot: [number, number, number]; scale: number }[] = [
      // Rear outer dark face (clearly visible from Rear view!)
      { t: 0.45, dir: [0.15, -0.22, -0.96], rot: [0.22, Math.PI, 0.18], scale: 1.1 },
      { t: 0.60, dir: [0.35, -0.12, -0.92], rot: [0.12, Math.PI - 0.35, -0.16], scale: 0.88 },
      // Right outer flank (visible from Side & 3/4 views!)
      { t: 0.48, dir: [0.96, -0.18, -0.18], rot: [0.08, Math.PI * 0.46, 0.22], scale: 1.02 },
      // Left outer flank
      { t: 0.50, dir: [-0.94, -0.18, -0.26], rot: [0.08, -Math.PI * 0.46, -0.22], scale: 0.96 },
    ];
    return specs.map((s) => {
      const center = tailCore.curve.getPointAt(s.t);
      const r = tailCore.radiusAt(s.t) + 0.032;
      const d = new THREE.Vector3(...s.dir).normalize();
      return {
        pos: [
          center.x + d.x * r * 0.94,
          center.y + d.y * r * 1.08,
          center.z + d.z * r * 1.02,
        ] as [number, number, number],
        rot: s.rot,
        scale: s.scale,
      };
    });
  }, [tailCore]);

  return (
    <group name="ZumiTail">
      {/* Main curved volumetric plume tail */}
      <mesh geometry={tailCore.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={furRoughness}
          metalness={0.0}
          sheen={furSheen}
          sheenRoughness={0.64}
          sheenColor="#DDD2F5"
          bumpMap={furBumpMap}
          bumpScale={0.018}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Layered sculpted fur plumes framing the crescent upper crest & dark underside */}
      {TAIL_PLUMES.map((spec, idx) => {
        const pt = tailCore.curve.getPointAt(spec.t);
        return (
          <mesh
            key={idx}
            geometry={plumeGeos[idx]}
            position={[
              pt.x + spec.offset[0],
              pt.y + spec.offset[1],
              pt.z + spec.offset[2],
            ]}
            rotation={spec.rot}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              vertexColors
              roughness={furRoughness}
              metalness={0.0}
              sheen={furSheen}
              sheenRoughness={0.62}
              sheenColor="#EFE9FD"
              bumpMap={furBumpMap}
              bumpScale={0.015}
              roughnessMap={furRoughnessMap}
            />
          </mesh>
        );
      })}

      {/* Pale five-point stars embedded cleanly into the dark indigo tail flanks */}
      {starPlacements.map((st, idx) => (
        <mesh
          key={`tail-star-${idx}`}
          geometry={tailStarGeo}
          position={st.pos}
          rotation={st.rot}
          scale={st.scale}
        >
          <meshPhysicalMaterial
            color="#E8DFF9"
            roughness={0.44}
            metalness={0.0}
            sheen={0.35}
            sheenColor="#FFFFFF"
            emissive="#C8B4EE"
            emissiveIntensity={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}
