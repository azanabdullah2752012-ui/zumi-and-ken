import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Cute compact baby feline nose and playful mischievous cat smirk.
 */
export function KenMuzzle() {
  const { noseGeo, mouthLeftGeo, mouthRightGeo } = useMemo(() => {
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, -0.022);
    noseShape.quadraticCurveTo(0.032, 0.014, 0.020, 0.020);
    noseShape.quadraticCurveTo(0, 0.024, -0.020, 0.020);
    noseShape.quadraticCurveTo(-0.032, 0.014, 0, -0.022);

    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 12,
    });
    noseGeo.center();

    // Cute playful mischievous W-smirk seated cleanly on baby muzzle
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.014, 0.024),
      new THREE.Vector3(-0.044, -0.038, 0.016),
      new THREE.Vector3(-0.094, -0.016, -0.004),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.014, 0.024),
      new THREE.Vector3(0.048, -0.040, 0.016),
      new THREE.Vector3(0.106, -0.002, -0.004),
    ]);

    const mouthLeftGeo = new THREE.TubeGeometry(leftCurve, 12, 0.008, 8, false);
    const mouthRightGeo = new THREE.TubeGeometry(rightCurve, 12, 0.008, 8, false);

    return { noseGeo, mouthLeftGeo, mouthRightGeo };
  }, []);

  useEffect(() => {
    return () => {
      noseGeo.dispose();
      mouthLeftGeo.dispose();
      mouthRightGeo.dispose();
    };
  }, [noseGeo, mouthLeftGeo, mouthRightGeo]);

  return (
    <group name="KenMuzzle" position={[0, -0.21, 0.99]} rotation={[0.06, 0, 0]}>
      {/* Small cute dark plum-obsidian nose */}
      <mesh geometry={noseGeo} castShadow scale={1.12}>
        <meshPhysicalMaterial
          color="#2A1D3D"
          roughness={0.28}
          metalness={0.06}
          clearcoat={0.68}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Playful mischievous baby smirk */}
      <group position={[0, -0.052, -0.012]}>
        <mesh geometry={mouthLeftGeo}>
          <meshStandardMaterial color="#181224" roughness={0.6} />
        </mesh>
        <mesh geometry={mouthRightGeo}>
          <meshStandardMaterial color="#181224" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}
