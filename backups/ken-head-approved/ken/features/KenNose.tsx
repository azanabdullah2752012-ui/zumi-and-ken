import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface KenNoseProps {
  visible?: boolean;
}

/**
 * KEN — FACIAL FEATURES MILESTONE V1: KenNose.tsx
 * Small but broad, softly rounded triangular dark charcoal-violet feline nose
 * with delicate nostril definition fitted cleanly to the locked V6 muzzle.
 */
export function KenNose({ visible = true }: KenNoseProps) {
  const noseGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.064);
    shape.quadraticCurveTo(0.095, -0.014, 0.114, 0.034);
    shape.quadraticCurveTo(0.116, 0.062, 0.056, 0.068);
    shape.quadraticCurveTo(0, 0.072, -0.056, 0.068);
    shape.quadraticCurveTo(-0.116, 0.062, -0.114, 0.034);
    shape.quadraticCurveTo(-0.095, -0.014, 0, -0.064);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 16,
    });
    geo.center();

    // Gently wrap nose backward to conform to the broad V6 muzzle front
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) - (x * x * 1.08 + Math.max(0, y) * 0.16));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      noseGeo.dispose();
    };
  }, [noseGeo]);

  if (!visible) return null;

  return (
    <group name="KenNose" position={[0, -0.075, 1.046]} rotation={[0.06, 0, 0]}>
      {/* Broad softly rounded charcoal-violet feline nose leather */}
      <mesh geometry={noseGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#3A2D54"
          roughness={0.28}
          metalness={0.08}
          clearcoat={0.72}
          clearcoatRoughness={0.20}
        />
      </mesh>

      {/* Subtle comma-angled feline nostril indentations */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.058, -0.004, 0.022]}
          rotation={[0, side * 0.35, side * -0.35]}
          scale={[1.05, 0.50, 0.50]}
        >
          <sphereGeometry args={[0.022, 12, 10]} />
          <meshStandardMaterial color="#150F1E" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}
