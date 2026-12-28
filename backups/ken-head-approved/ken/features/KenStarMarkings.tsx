import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFourPointStarGeometry } from './kenFurUtils';

interface KenStarMarkingsProps {
  visible?: boolean;
}

/**
 * KEN — MAJESTIC VOID-BORN CELESTIAL & TIGER-CUB MARKINGS
 *
 * Signature royal forehead emblem + crisp temple stars + clearly visible
 * luminous silver-lavender tiger-cub stripes contoured proudly on the cheeks.
 */
export function KenStarMarkings({ visible = true }: KenStarMarkingsProps) {
  const {
    foreheadStarGeo,
    crescentGeo,
    templeStarGeo,
    browSparkGeo,
    cheekStripeTopGeo,
    cheekStripeLowGeo,
  } = useMemo(() => {
    const foreheadStarGeo = createFourPointStarGeometry(0.165, 0.095, 0.024, 0.016, 0.34);
    const templeStarGeo = createFourPointStarGeometry(0.122, 0.074, 0.019, 0.014, 0.38);
    const browSparkGeo = createFourPointStarGeometry(0.048, 0.032, 0.010, 0.011, 0.28);

    // Delicate royal silver-lavender crescent beneath the forehead star
    const crescentCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.03, -0.02),
      new THREE.Vector3(0, -0.025, 0.02),
      new THREE.Vector3(0.11, 0.03, -0.02),
    ]);
    const crescentGeo = new THREE.TubeGeometry(crescentCurve, 16, 0.011, 8, false);

    // Clearly visible swept tiger-cub markings positioned proud outside the cheek curve!
    const topCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.0, 0.08),
      new THREE.Vector3(0.10, 0.035, -0.04),
      new THREE.Vector3(0.13, 0.015, -0.24),
    ]);
    const lowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.0, 0.08),
      new THREE.Vector3(0.09, -0.015, -0.04),
      new THREE.Vector3(0.12, -0.055, -0.22),
    ]);
    const cheekStripeTopGeo = new THREE.TubeGeometry(topCurve, 16, 0.021, 8, false);
    const cheekStripeLowGeo = new THREE.TubeGeometry(lowCurve, 16, 0.017, 8, false);

    return {
      foreheadStarGeo,
      crescentGeo,
      templeStarGeo,
      browSparkGeo,
      cheekStripeTopGeo,
      cheekStripeLowGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      foreheadStarGeo.dispose();
      crescentGeo.dispose();
      templeStarGeo.dispose();
      browSparkGeo.dispose();
      cheekStripeTopGeo.dispose();
      cheekStripeLowGeo.dispose();
    };
  }, [
    foreheadStarGeo,
    crescentGeo,
    templeStarGeo,
    browSparkGeo,
    cheekStripeTopGeo,
    cheekStripeLowGeo,
  ]);

  if (!visible) return null;

  const starMat = (
    <meshStandardMaterial
      color="#F5F0FF"
      emissive="#B38EFF"
      emissiveIntensity={0.82}
      roughness={0.26}
      metalness={0.34}
    />
  );

  const stripeMat = (
    <meshStandardMaterial
      color="#E6DDFF"
      emissive="#A178FF"
      emissiveIntensity={0.72}
      roughness={0.34}
      metalness={0.26}
    />
  );

  return (
    <group name="KenStarMarkings">
      {/* Signature centered royal 4-point celestial forehead star + delicate crescent */}
      <mesh
        geometry={foreheadStarGeo}
        position={[0, 0.45, 0.74]}
        rotation={[-0.34, 0, 0]}
      >
        {starMat}
      </mesh>
      <mesh
        geometry={crescentGeo}
        position={[0, 0.30, 0.79]}
        rotation={[-0.28, 0, 0]}
      >
        {starMat}
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side} name={side === -1 ? 'KenMarkingsLeft' : 'KenMarkingsRight'}>
          {/* Primary temple 4-point star */}
          <mesh
            geometry={templeStarGeo}
            position={[side * 0.82, 0.34, 0.54]}
            rotation={[-0.20, side * 0.86, side * -0.14]}
          >
            {starMat}
          </mesh>

          {/* Upper brow sparkle cleanly proud of skull */}
          <mesh
            geometry={browSparkGeo}
            position={[side * 0.78, 0.55, 0.60]}
            rotation={[-0.32, side * 0.66, 0]}
          >
            {starMat}
          </mesh>

          {/* Clearly visible glowing silver-lavender tiger-cub cheek stripes */}
          <group scale={[side, 1, 1]}>
            <mesh
              geometry={cheekStripeTopGeo}
              position={[0.82, 0.03, 0.48]}
              rotation={[-0.08, 0.14, 0.16]}
            >
              {stripeMat}
            </mesh>
            <mesh
              geometry={cheekStripeLowGeo}
              position={[0.85, -0.10, 0.45]}
              rotation={[-0.04, 0.16, 0.10]}
            >
              {stripeMat}
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
