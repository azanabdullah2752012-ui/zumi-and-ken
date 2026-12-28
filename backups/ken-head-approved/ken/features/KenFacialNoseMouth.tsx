import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface KenFacialNoseMouthProps {
  visible?: boolean;
}

/**
 * Ken Facial Features V1 — Broad Feline Nose & Subtle Mouth.
 * Follows V4's broad blunt lion-tiger cub muzzle & whisker pads:
 * - Softly rounded triangular big-cat nose in dark charcoal-violet (#2A2236)
 * - Subtle understated nostril indentations
 * - Delicate composed feline mouth curve tucked cleanly below the philtrum
 */
export function KenFacialNoseMouth({ visible = true }: KenFacialNoseMouthProps) {
  const { noseGeo, philtrumGeo, mouthLeftGeo, mouthRightGeo } = useMemo(() => {
    // Broad softly rounded triangular feline rhinarium nose shape
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.065);
    shape.quadraticCurveTo(0.095, -0.015, 0.112, 0.032);
    shape.quadraticCurveTo(0.115, 0.062, 0.055, 0.068);
    shape.quadraticCurveTo(0, 0.072, -0.055, 0.068);
    shape.quadraticCurveTo(-0.115, 0.062, -0.112, 0.032);
    shape.quadraticCurveTo(-0.095, -0.015, 0, -0.065);

    const noseGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 16,
    });
    noseGeo.center();

    // Gently curve the nose back around the broad muzzle front
    const pos = noseGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) - (x * x * 1.15 + Math.max(0, y) * 0.18));
    }
    noseGeo.computeVertexNormals();

    // Short understated vertical philtrum line descending from nose bottom
    const philCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.058, 0.018),
      new THREE.Vector3(0, -0.115, 0.020),
    ]);
    const philtrumGeo = new THREE.TubeGeometry(philCurve, 8, 0.0085, 8, false);

    // Subtle understated playful feline mouth curve tucked cleanly between whisker pads
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.112, 0.022),
      new THREE.Vector3(-0.072, -0.146, 0.010),
      new THREE.Vector3(-0.152, -0.106, -0.026),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.112, 0.022),
      new THREE.Vector3(0.076, -0.148, 0.012),
      new THREE.Vector3(0.168, -0.092, -0.024),
    ]);
    const mouthLeftGeo = new THREE.TubeGeometry(leftCurve, 14, 0.0095, 8, false);
    const mouthRightGeo = new THREE.TubeGeometry(rightCurve, 14, 0.0095, 8, false);

    return { noseGeo, philtrumGeo, mouthLeftGeo, mouthRightGeo };
  }, []);

  useEffect(() => {
    return () => {
      noseGeo.dispose();
      philtrumGeo.dispose();
      mouthLeftGeo.dispose();
      mouthRightGeo.dispose();
    };
  }, [noseGeo, philtrumGeo, mouthLeftGeo, mouthRightGeo]);

  if (!visible) return null;

  return (
    <group name="KenFacialNoseMouthV1" position={[0, -0.078, 1.008]} rotation={[0.06, 0, 0]}>
      {/* Broad softly rounded charcoal-violet feline nose */}
      <mesh geometry={noseGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#2A2236"
          roughness={0.34}
          metalness={0.04}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
        />
      </mesh>

      {/* Subtle nostril dimples */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.056, -0.006, 0.022]}
          rotation={[0, side * 0.35, side * -0.35]}
          scale={[1.0, 0.52, 0.5]}
        >
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshStandardMaterial color="#16101E" roughness={0.65} />
        </mesh>
      ))}

      {/* Subtle central philtrum & understated confident mouth line */}
      <mesh geometry={philtrumGeo}>
        <meshStandardMaterial color="#2D2538" roughness={0.68} />
      </mesh>
      <mesh geometry={mouthLeftGeo}>
        <meshStandardMaterial color="#2D2538" roughness={0.68} />
      </mesh>
      <mesh geometry={mouthRightGeo}>
        <meshStandardMaterial color="#2D2538" roughness={0.68} />
      </mesh>
    </group>
  );
}
