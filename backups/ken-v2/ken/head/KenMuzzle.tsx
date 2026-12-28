import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Refined feline nose leather and calm subtle mouth line for redesigned Ken (v2).
 */
export function KenMuzzle() {
  const { noseGeo, mouthLeftGeo, mouthRightGeo } = useMemo(() => {
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, -0.022);
    noseShape.quadraticCurveTo(0.032, 0.012, 0.020, 0.018);
    noseShape.quadraticCurveTo(0, 0.022, -0.020, 0.018);
    noseShape.quadraticCurveTo(-0.032, 0.012, 0, -0.022);

    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 12,
    });
    noseGeo.center();

    // Subtle composed feline mouth (calm confident poise)
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.012, 0.022),
      new THREE.Vector3(-0.044, -0.028, 0.014),
      new THREE.Vector3(-0.092, -0.014, -0.004),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.012, 0.022),
      new THREE.Vector3(0.046, -0.028, 0.014),
      new THREE.Vector3(0.098, -0.006, -0.004),
    ]);

    const mouthLeftGeo = new THREE.TubeGeometry(leftCurve, 12, 0.0072, 8, false);
    const mouthRightGeo = new THREE.TubeGeometry(rightCurve, 12, 0.0072, 8, false);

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
    <group name="KenMuzzle" position={[0, -0.22, 1.185]} rotation={[0.06, 0, 0]}>
      {/* Refined dark obsidian-charcoal feline nose */}
      <mesh geometry={noseGeo} castShadow scale={1.22}>
        <meshPhysicalMaterial
          color="#1E182A"
          roughness={0.28}
          metalness={0.08}
          clearcoat={0.68}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Calm refined feline mouth line */}
      <group position={[0, -0.056, -0.012]}>
        <mesh geometry={mouthLeftGeo}>
          <meshStandardMaterial color="#171222" roughness={0.62} />
        </mesh>
        <mesh geometry={mouthRightGeo}>
          <meshStandardMaterial color="#171222" roughness={0.62} />
        </mesh>
      </group>
    </group>
  );
}
