import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Refined dark obsidian feline nose button and subtle confident smirk mouth.
 */
export function KenMuzzle() {
  const { noseGeo, mouthLeftGeo, mouthRightGeo } = useMemo(() => {
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, -0.024);
    noseShape.quadraticCurveTo(0.032, 0.014, 0.020, 0.020);
    noseShape.quadraticCurveTo(0, 0.023, -0.020, 0.020);
    noseShape.quadraticCurveTo(-0.032, 0.014, 0, -0.024);

    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.007,
      bevelSegments: 3,
      curveSegments: 10,
    });
    noseGeo.center();

    // Subtle knowing feline half-smirk sitting cleanly on the front muzzle curve
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.014, 0.024),
      new THREE.Vector3(-0.048, -0.028, 0.016),
      new THREE.Vector3(-0.098, -0.016, -0.002),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.014, 0.024),
      new THREE.Vector3(0.052, -0.030, 0.018),
      new THREE.Vector3(0.116, 0.002, -0.002),
    ]);

    const mouthLeftGeo = new THREE.TubeGeometry(leftCurve, 12, 0.0085, 8, false);
    const mouthRightGeo = new THREE.TubeGeometry(rightCurve, 12, 0.0085, 8, false);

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
    <group name="KenMuzzle" position={[0, -0.215, 1.155]} rotation={[0.06, 0, 0]}>
      {/* Refined dark plum-obsidian feline nose sitting proudly on muzzle tip */}
      <mesh geometry={noseGeo} castShadow scale={1.18}>
        <meshPhysicalMaterial
          color="#2B1B4A"
          roughness={0.26}
          metalness={0.1}
          clearcoat={0.7}
          clearcoatRoughness={0.16}
        />
      </mesh>

      {/* Subtle smirk seam sitting cleanly against silver-lavender muzzle */}
      <group position={[0, -0.056, -0.026]}>
        <mesh geometry={mouthLeftGeo}>
          <meshStandardMaterial color="#180F29" roughness={0.58} />
        </mesh>
        <mesh geometry={mouthRightGeo}>
          <meshStandardMaterial color="#180F29" roughness={0.58} />
        </mesh>
      </group>
    </group>
  );
}
