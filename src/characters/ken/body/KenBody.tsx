import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createCurvedFurLockGeometry } from '../features/kenFurUtils';

interface KenBodyProps {
  visible?: boolean;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

interface ManeLock {
  pos: [number, number, number];
  rot: [number, number, number];
  len: number;
  w: number;
  bendZ: number;
  color: string;
}

// Regal royal mane flowing from under chin & cheeks down across proud standing chest & shoulders!
const MANE_LOCKS: ManeLock[] = [
  // Center hero chest cascade
  { pos: [0.0, 0.24, 0.72], rot: [2.76, 0.0, 0.0], len: 0.96, w: 0.34, bendZ: 0.14, color: '#140E22' },
  // Center royal silver-lavender crest gleaming down proud chest
  { pos: [0.0, 0.20, 0.86], rot: [2.72, 0.0, 0.0], len: 0.78, w: 0.135, bendZ: 0.16, color: '#EFE8FF' },
  // Inner flanking chest locks
  { pos: [-0.28, 0.24, 0.66], rot: [2.72, -0.22, 0.26], len: 0.86, w: 0.28, bendZ: 0.12, color: '#171128' },
  { pos: [0.28, 0.24, 0.66],  rot: [2.72, 0.22, -0.26], len: 0.86, w: 0.28, bendZ: 0.12, color: '#171128' },
  // Silver-lavender flanking wisps
  { pos: [-0.24, 0.18, 0.78], rot: [2.68, -0.18, 0.20], len: 0.64, w: 0.10, bendZ: 0.14, color: '#D3C5FA' },
  { pos: [0.24, 0.18, 0.78],  rot: [2.68, 0.18, -0.20], len: 0.64, w: 0.10, bendZ: 0.14, color: '#D3C5FA' },
  // Sweeping shoulder-mantle drape
  { pos: [-0.46, 0.22, 0.42], rot: [2.64, -0.44, 0.38], len: 0.76, w: 0.26, bendZ: 0.04, color: '#120D1F' },
  { pos: [0.46, 0.22, 0.42],  rot: [2.64, 0.44, -0.38], len: 0.76, w: 0.26, bendZ: 0.04, color: '#120D1F' },
  // Rear nape-to-withers royal mane cascade + mid-back dorsal crest
  { pos: [0.0, 0.46, -0.02], rot: [-2.18, 0.0, 0.0], len: 0.94, w: 0.36, bendZ: -0.20, color: '#120D1F' },
  { pos: [-0.30, 0.42, 0.02], rot: [-2.14, 0.32, 0.22], len: 0.82, w: 0.28, bendZ: -0.18, color: '#150F24' },
  { pos: [0.30, 0.42, 0.02],  rot: [-2.14, -0.32, -0.22], len: 0.82, w: 0.28, bendZ: -0.18, color: '#150F24' },
  { pos: [0.0, 0.26, -0.36], rot: [-1.86, 0.0, 0.0], len: 0.68, w: 0.28, bendZ: -0.18, color: '#140E22' },
  { pos: [0.0, 0.22, -0.44], rot: [-1.82, 0.0, 0.0], len: 0.56, w: 0.11, bendZ: -0.16, color: '#CFC1F5' },
];

/**
 * KEN — HEROIC STANDING DIVINE LION-TIGER TORSO & ROYAL MANE
 * Built from overlapping organic muscular forms (chest, loin, pelvis, arched neck) —
 * ZERO uniform sausage tube, ZERO hard PVC-pipe neck edge!
 */
export function KenBody({ visible = true, furBumpMap, furRoughnessMap }: KenBodyProps) {
  const { chestGeo, waistGeo, pelvisGeo, neckGeo, maneGeos } = useMemo(() => {
    // Broad deep heroic lion barrel-chest
    const chestGeo = new THREE.SphereGeometry(1, 36, 28);
    chestGeo.scale(0.76, 0.70, 0.84);

    // Muscular athletic tapered waist/loin bridging chest & pelvis
    const waistGeo = new THREE.SphereGeometry(1, 32, 24);
    waistGeo.scale(0.58, 0.56, 0.78);

    // Powerful rounded feline pelvis/haunches
    const pelvisGeo = new THREE.SphereGeometry(1, 36, 28);
    pelvisGeo.scale(0.68, 0.62, 0.74);

    // Smooth organic arched muscular neck (ellipsoid — ZERO cut cylinder edge!)
    const neckGeo = new THREE.SphereGeometry(1, 32, 24);
    neckGeo.scale(0.56, 0.68, 0.62);

    const maneGeos = MANE_LOCKS.map((m) =>
      createCurvedFurLockGeometry({
        length: m.len,
        baseWidth: m.w,
        baseThickness: m.w * 0.58,
        bendX: 0,
        bendZ: m.bendZ,
        tipPinch: 0.035,
        ridgeAmp: 0.07,
      })
    );

    return { chestGeo, waistGeo, pelvisGeo, neckGeo, maneGeos };
  }, []);

  useEffect(() => {
    return () => {
      chestGeo.dispose();
      waistGeo.dispose();
      pelvisGeo.dispose();
      neckGeo.dispose();
      maneGeos.forEach((g) => g.dispose());
    };
  }, [chestGeo, waistGeo, pelvisGeo, neckGeo, maneGeos]);

  if (!visible) return null;

  const furMat = (
    <meshPhysicalMaterial
      color="#120D1F"
      roughness={0.82}
      metalness={0.04}
      sheen={0.78}
      sheenColor="#7652D6"
      sheenRoughness={0.56}
      bumpMap={furBumpMap}
      bumpScale={0.016}
      roughnessMap={furRoughnessMap}
    />
  );

  return (
    <group name="KenBody">
      {/* Smooth organic proud arched neck rising seamlessly into approved KenHead */}
      <mesh
        name="KenOrganicNeck"
        geometry={neckGeo}
        position={[0, 0.14, 0.44]}
        rotation={[0.38, 0, 0]}
        castShadow
        receiveShadow
      >
        {furMat}
      </mesh>

      {/* Broad heroic lion-tiger barrel chest */}
      <mesh
        name="KenHeroChest"
        geometry={chestGeo}
        position={[0, -0.34, 0.20]}
        rotation={[-0.14, 0, 0]}
        castShadow
        receiveShadow
      >
        {furMat}
      </mesh>

      {/* Muscular tapered athletic waist / loin */}
      <mesh
        name="KenAthleticWaist"
        geometry={waistGeo}
        position={[0, -0.46, -0.52]}
        rotation={[0.06, 0, 0]}
        castShadow
        receiveShadow
      >
        {furMat}
      </mesh>

      {/* Powerful sculpted pelvis & haunches */}
      <mesh
        name="KenHeroPelvis"
        geometry={pelvisGeo}
        position={[0, -0.44, -1.04]}
        rotation={[0.10, 0, 0]}
        castShadow
        receiveShadow
      >
        {furMat}
      </mesh>

      {/* 360° Flowing Royal Obsidian & Silver-Lavender Mane */}
      <group name="KenRoyalMane">
        {MANE_LOCKS.map((m, i) => (
          <mesh
            key={i}
            geometry={maneGeos[i]}
            position={m.pos}
            rotation={m.rot}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={m.color}
              roughness={0.82}
              metalness={0.04}
              sheen={0.74}
              sheenColor="#805BE0"
              sheenRoughness={0.56}
              bumpMap={furBumpMap}
              bumpScale={0.014}
              roughnessMap={furRoughnessMap}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
