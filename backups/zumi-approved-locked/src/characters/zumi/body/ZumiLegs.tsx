import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createZumiLegGeometry,
  createZumiPawGeometry,
} from '../../shared/geometry/bodySculptUtils';

interface ZumiLegsProps {
  showFrontLegs: boolean;
  showBackLegs: boolean;
  furBumpMap: THREE.CanvasTexture;
  furRoughnessMap: THREE.CanvasTexture;
  furRoughness: number;
  furSheen: number;
}

/**
 * Zumi's four short, sturdy seated legs and plush paws:
 * - Front paws: dark charcoal-purple with sculpted toes & subtle dark toe-beans underneath.
 * - Back paws: pale lilac-white, slightly larger, with clearly visible dark plum toe-beans.
 */
export function ZumiLegs({
  showFrontLegs,
  showBackLegs,
  furBumpMap,
  furRoughnessMap,
  furRoughness,
  furSheen,
}: ZumiLegsProps) {
  const { frontLegGeo, frontPawGeo, backLegGeo, backPawGeo } = useMemo(() => {
    return {
      frontLegGeo: createZumiLegGeometry(0.46, 0.20, 0.145, 0.055),
      frontPawGeo: createZumiPawGeometry(0.185, 0.125, 0.225),
      backLegGeo: createZumiLegGeometry(0.38, 0.26, 0.175, 0.08),
      backPawGeo: createZumiPawGeometry(0.215, 0.145, 0.27),
    };
  }, []);

  useEffect(() => {
    return () => {
      frontLegGeo.dispose();
      frontPawGeo.dispose();
      backLegGeo.dispose();
      backPawGeo.dispose();
    };
  }, [frontLegGeo, frontPawGeo, backLegGeo, backPawGeo]);

  if (!showFrontLegs && !showBackLegs) return null;

  const renderToeBeans = (isFront: boolean) => {
    const beanColor = isFront ? '#1C132D' : '#31214A';
    const yPos = isFront ? -0.055 : -0.05;
    const zFront = isFront ? 0.105 : 0.145;
    const spread = isFront ? 0.068 : 0.082;
    return (
      <group>
        {/* Central metacarpal pad */}
        <mesh position={[0, yPos - 0.008, zFront - 0.095]} scale={[1.25, 0.65, 1.0]}>
          <sphereGeometry args={[isFront ? 0.044 : 0.056, 12, 10]} />
          <meshStandardMaterial color={beanColor} roughness={0.62} />
        </mesh>
        {/* 3 toe beans peeking softly around paw front */}
        {[-1, 0, 1].map((idx) => (
          <mesh
            key={idx}
            position={[idx * spread, yPos, zFront - Math.abs(idx) * 0.025]}
            scale={[0.92, 0.68, 1.05]}
          >
            <sphereGeometry args={[isFront ? 0.028 : 0.036, 12, 10]} />
            <meshStandardMaterial color={beanColor} roughness={0.58} />
          </mesh>
        ))}
      </group>
    );
  };

  const renderFrontLeg = (side: -1 | 1) => (
    <group
      key={`front-${side}`}
      name={side === -1 ? 'ZumiFrontLegLeft' : 'ZumiFrontLegRight'}
      position={[side * 0.28, 0.50, 0.42]}
      rotation={[0.08, side * -0.06, side * -0.04]}
    >
      {/* Sturdy plush upper leg emerging from beneath chest ruff */}
      <mesh geometry={frontLegGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#261C3B"
          roughness={furRoughness}
          metalness={0.0}
          sheen={furSheen}
          sheenRoughness={0.68}
          sheenColor="#7E69AB"
          bumpMap={furBumpMap}
          bumpScale={0.015}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Dark charcoal-purple rounded front paw */}
      <group position={[0, -0.42, 0.09]}>
        <mesh geometry={frontPawGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#201730"
            roughness={0.82}
            metalness={0.0}
            sheen={0.52}
            sheenRoughness={0.66}
            sheenColor="#6B5694"
            bumpMap={furBumpMap}
            bumpScale={0.012}
          />
        </mesh>

        {/* 3 sculpted soft toe cushions */}
        {[-0.072, 0, 0.072].map((tx, i) => (
          <mesh
            key={i}
            position={[tx, -0.01, 0.165 - Math.abs(tx) * 0.25]}
            scale={[0.88, 0.86, 1.08]}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.062, 16, 12]} />
            <meshPhysicalMaterial
              color="#251B38"
              roughness={0.82}
              sheen={0.48}
              sheenColor="#7964A4"
            />
          </mesh>
        ))}

        {renderToeBeans(true)}
      </group>
    </group>
  );

  const renderBackLeg = (side: -1 | 1) => (
    <group
      key={`back-${side}`}
      name={side === -1 ? 'ZumiBackLegLeft' : 'ZumiBackLegRight'}
      position={[side * 0.48, 0.44, -0.02]}
      rotation={[0.06, side * 0.36, side * -0.08]}
    >
      {/* Plump seated haunch blending seamlessly into pear-shaped torso */}
      <mesh geometry={backLegGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#241A39"
          roughness={furRoughness}
          metalness={0.0}
          sheen={furSheen}
          sheenRoughness={0.68}
          sheenColor="#7E69AB"
          bumpMap={furBumpMap}
          bumpScale={0.015}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      {/* Pale lilac-white rounded larger back paw resting firmly outward */}
      <group position={[side * 0.05, -0.32, 0.16]}>
        <mesh geometry={backPawGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#E5DDF4"
            roughness={0.84}
            metalness={0.0}
            sheen={0.68}
            sheenRoughness={0.62}
            sheenColor="#FAF7FF"
            bumpMap={furBumpMap}
            bumpScale={0.012}
          />
        </mesh>

        {/* 3 plump pale lilac toe cushions */}
        {[-0.088, 0, 0.088].map((tx, i) => (
          <mesh
            key={i}
            position={[tx, -0.008, 0.205 - Math.abs(tx) * 0.25]}
            scale={[0.9, 0.85, 1.08]}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.072, 16, 12]} />
            <meshPhysicalMaterial
              color="#EDE6F9"
              roughness={0.82}
              sheen={0.64}
              sheenColor="#FFFFFF"
            />
          </mesh>
        ))}

        {/* Prominent dark plum toe-beans on underside/front */}
        {renderToeBeans(false)}
      </group>
    </group>
  );

  return (
    <group name="ZumiLegs">
      {showFrontLegs && (
        <>
          {renderFrontLeg(-1)}
          {renderFrontLeg(1)}
        </>
      )}
      {showBackLegs && (
        <>
          {renderBackLeg(-1)}
          {renderBackLeg(1)}
        </>
      )}
    </group>
  );
}
