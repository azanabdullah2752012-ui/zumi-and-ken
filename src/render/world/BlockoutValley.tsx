import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight, WORLD_HALF_SIZE } from '../../game/world/TerrainHeightfield';
import { getZoneAt, ZONES } from '../../game/world/ZoneRegistry';

/**
 * Clean, minimal Milestone 1 blockout valley.
 * Intentionally avoids heavy prop dressing, water shaders, weather, or clutter —
 * proving the connected 6-zone living-world core first.
 */
export function BlockoutValley() {
  const terrainGeo = useMemo(() => {
    const size = WORLD_HALF_SIZE * 2;
    const g = new THREE.PlaneGeometry(size, size, 64, 64);
    g.rotateX(-Math.PI * 0.5);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainHeight(x, z));
      const zone = getZoneAt(x, z);
      tmp.set(zone.groundColor);
      // Gentle subtle tonal shift so the connected terrain reads clearly
      const shade = 0.94 + Math.sin(x * 0.14 + z * 0.14) * 0.06;
      colors[i * 3] = tmp.r * shade;
      colors[i * 3 + 1] = tmp.g * shade;
      colors[i * 3 + 2] = tmp.b * shade;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => terrainGeo.dispose(), [terrainGeo]);

  return (
    <group name="BlockoutValley">
      {/* Continuous valley heightfield */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} />
      </mesh>

      {/* Minimal shallow Pond plane */}
      <mesh position={[13, -0.34, 8]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <circleGeometry args={[6.4, 36]} />
        <meshStandardMaterial color="#6BC3E8" roughness={0.28} metalness={0.06} transparent opacity={0.85} />
      </mesh>

      {/* Zone landmark silhouettes (blockout only) */}
      {/* Cozy Home blockout */}
      <group position={[-14, getTerrainHeight(-14, -11.5), -11.5]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 2.8, 3.6]} />
          <meshStandardMaterial color="#F2E4CC" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.4, 0]} rotation={[0, Math.PI * 0.25, 0]} castShadow>
          <coneGeometry args={[3.6, 1.8, 4]} />
          <meshStandardMaterial color="#A97458" roughness={0.88} />
        </mesh>
      </group>

      {/* Woodland blockout canopy silhouettes */}
      {[[14.5, -11, 1.2], [18.5, -8.5, 1.0], [11.5, -14.5, 1.1]].map(([x, z, s], i) => (
        <group key={i} position={[x, getTerrainHeight(x, z), z]} scale={s}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.4, 2.4, 8]} />
            <meshStandardMaterial color="#7C5638" roughness={0.94} />
          </mesh>
          <mesh position={[0, 3.4, 0]} castShadow>
            <coneGeometry args={[2.1, 3.4, 8]} />
            <meshStandardMaterial color="#589B54" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Scenic Lookout marker */}
      <group position={[0, getTerrainHeight(0, -22.5), -22.5]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.72, 1.7, 7]} />
          <meshStandardMaterial color="#C8C4BA" roughness={0.92} />
        </mesh>
        <mesh position={[0, 2.0, 0]}>
          <octahedronGeometry args={[0.35, 0]} />
          <meshStandardMaterial color="#FFF3C8" emissive="#FFD470" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Subtle Garden bed outline blockout */}
      <group position={[-11, getTerrainHeight(-11, 10) + 0.06, 10]}>
        <mesh receiveShadow>
          <boxGeometry args={[4.4, 0.14, 2.6]} />
          <meshStandardMaterial color="#A8825A" roughness={0.95} />
        </mesh>
      </group>

      {/* Soft zone boundary markers (low visual noise) */}
      {ZONES.map((z) => (
        <mesh
          key={z.id}
          position={[z.center[0], getTerrainHeight(z.center[0], z.center[1]) + 0.03, z.center[1]]}
          rotation={[-Math.PI * 0.5, 0, 0]}
        >
          <ringGeometry args={[z.radius - 0.12, z.radius, 48]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.14} />
        </mesh>
      ))}
    </group>
  );
}
