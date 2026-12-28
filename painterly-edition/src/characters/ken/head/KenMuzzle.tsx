import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { sampleKenHeadSurface } from '../kenGeometry';

/**
 * Refined tiny dark feline nose & playful mischievous baby 'w' smirk,
 * seated mathematically flush via sampleKenHeadSurface().
 */
export function KenMuzzle() {
  const { noseGeo, mouthLeftGeo, mouthRightGeo, noseAnchor } = useMemo(() => {
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, -0.022);
    noseShape.quadraticCurveTo(0.032, 0.014, 0.020, 0.020);
    noseShape.quadraticCurveTo(0, 0.024, -0.020, 0.020);
    noseShape.quadraticCurveTo(-0.032, 0.014, 0, -0.022);

    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 12,
    });
    noseGeo.center();

    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.012, 0.018),
      new THREE.Vector3(-0.044, -0.038, 0.010),
      new THREE.Vector3(-0.094, -0.016, -0.008),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.012, 0.018),
      new THREE.Vector3(0.048, -0.040, 0.010),
      new THREE.Vector3(0.106, -0.002, -0.008),
    ]);

    const mouthLeftGeo = new THREE.TubeGeometry(leftCurve, 12, 0.008, 8, false);
    const mouthRightGeo = new THREE.TubeGeometry(rightCurve, 12, 0.008, 8, false);
    const noseAnchor = sampleKenHeadSurface(0, -0.25, 0.96, 0.012);

    return { noseGeo, mouthLeftGeo, mouthRightGeo, noseAnchor };
  }, []);

  useEffect(() => {
    return () => {
      noseGeo.dispose();
      mouthLeftGeo.dispose();
      mouthRightGeo.dispose();
    };
  }, [noseGeo, mouthLeftGeo, mouthRightGeo]);

  return (
    <group
      name="KenMuzzle"
      position={noseAnchor.position}
      quaternion={noseAnchor.quaternion}
    >
      <mesh geometry={noseGeo} castShadow scale={1.12}>
        <meshPhysicalMaterial
          color="#2A1D3D"
          roughness={0.28}
          metalness={0.06}
          clearcoat={0.68}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <group position={[0, -0.056, -0.008]}>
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
