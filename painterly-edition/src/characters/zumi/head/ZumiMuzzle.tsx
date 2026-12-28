import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface ZumiMuzzleProps {
  visible: boolean;
}

/**
 * Tiny delicate sculpted nose & soft cat-mouth seam for authentic Lumori charm
 * without a bulky cartoon snout.
 */
export function ZumiMuzzle({ visible }: ZumiMuzzleProps) {
  const { noseGeo, mouthLeftGeo, mouthRightGeo } = useMemo(() => {
    // Tiny rounded inverted-triangle nose sculpted cleanly
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, -0.022);
    noseShape.quadraticCurveTo(0.032, 0.016, 0.022, 0.022);
    noseShape.quadraticCurveTo(0, 0.026, -0.022, 0.022);
    noseShape.quadraticCurveTo(-0.032, 0.016, 0, -0.022);

    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 12,
    });
    noseGeo.center();

    // Soft curved W-like tiny smile lines
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.015, 0.014),
      new THREE.Vector3(-0.044, -0.046, 0.008),
      new THREE.Vector3(-0.092, -0.022, -0.012),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.015, 0.014),
      new THREE.Vector3(0.044, -0.046, 0.008),
      new THREE.Vector3(0.092, -0.022, -0.012),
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

  if (!visible) return null;

  return (
    <group name="ZumiMuzzle" position={[0, -0.225, 1.032]} rotation={[0.06, 0, 0]}>
      {/* Tiny plum-mauve nose button */}
      <mesh geometry={noseGeo} castShadow>
        <meshPhysicalMaterial
          color="#6C4E86"
          roughness={0.34}
          metalness={0.0}
          clearcoat={0.55}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Delicate dark plum mouth curves */}
      <group position={[0, -0.046, -0.006]}>
        <mesh geometry={mouthLeftGeo}>
          <meshStandardMaterial color="#3A2854" roughness={0.65} />
        </mesh>
        <mesh geometry={mouthRightGeo}>
          <meshStandardMaterial color="#3A2854" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}
