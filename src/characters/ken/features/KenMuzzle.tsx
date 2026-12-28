import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface KenMuzzleProps {
  visible?: boolean;
}

/**
 * KEN — BROAD FELINE WHISKER PADS + SLEEK SILVER-LAVENDER WHISKERS
 * Gives an immediate, unmistakable cat-like silhouette with plush obsidian pads
 * and delicate luminous tapered whiskers sweeping gracefully outward.
 */
export function KenMuzzle({ visible = true }: KenMuzzleProps) {
  const { padGeo, whiskerGeos } = useMemo(() => {
    const padGeo = new THREE.SphereGeometry(1, 28, 22);
    const pos = padGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      x *= 0.165;
      y *= 0.105;
      z *= 0.088;
      if (y < 0) y *= 1.08;
      pos.setXYZ(i, x, y, z);
    }
    padGeo.computeVertexNormals();

    // 3 sleek unbroken gracefully arched cat whiskers seated on the OUTER muzzle pads (clear of mouth!)
    const makeWhisker = (yOff: number, len: number, lift: number, back: number) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.20, yOff, 0.088),
        new THREE.Vector3(0.20 + len * 0.42, yOff + lift * 0.55, 0.095 - back * 0.22),
        new THREE.Vector3(0.20 + len, yOff + lift, 0.082 - back),
      ]);
      return new THREE.TubeGeometry(curve, 18, 0.0072, 6, false);
    };

    const whiskerGeos = [
      makeWhisker(0.056, 0.66, 0.11, 0.06),
      makeWhisker(0.024, 0.78, 0.036, 0.10),
      makeWhisker(-0.008, 0.62, -0.028, 0.08),
    ];

    return { padGeo, whiskerGeos };
  }, []);

  useEffect(() => {
    return () => {
      padGeo.dispose();
      whiskerGeos.forEach((g) => g.dispose());
    };
  }, [padGeo, whiskerGeos]);

  if (!visible) return null;

  return (
    <group name="KenMuzzle" position={[0, -0.185, 0.968]}>
      {/* Left & right softly rounded obsidian whisker-pad cushions */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            name={side === -1 ? 'KenWhiskerPadLeft' : 'KenWhiskerPadRight'}
            geometry={padGeo}
            position={[side * 0.145, 0, 0]}
            rotation={[0.06, side * 0.22, side * -0.08]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#1B142C"
              roughness={0.86}
              metalness={0.0}
              sheen={0.62}
              sheenColor="#6B4DC4"
              sheenRoughness={0.62}
            />
          </mesh>

          {/* Sleek silver-lavender cat whiskers */}
          <group scale={[side, 1, 1]}>
            {whiskerGeos.map((g, i) => (
              <mesh key={i} geometry={g}>
                <meshStandardMaterial
                  color="#D7CEF2"
                  emissive="#8F6EFF"
                  emissiveIntensity={0.28}
                  roughness={0.42}
                  metalness={0.25}
                />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}
