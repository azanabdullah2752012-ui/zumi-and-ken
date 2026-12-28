import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createFourPointStarGeometry } from '../features/kenFurUtils';

interface KenBodyMarkingsProps {
  visible?: boolean;
}

/**
 * KEN — RICH VOID-BORN CELESTIAL & TIGER-CUB BODY MARKINGS
 *
 * Eliminates bare back/haunch space with:
 *  - Bright, unobstructed shoulder & haunch 4-point celestial stars
 *  - Curved luminous silver-lavender tiger-stripe markings across outer thighs & flanks
 *  - Celestial spine constellations running cleanly down the back to the tail root
 */
export function KenBodyMarkings({ visible = true }: KenBodyMarkingsProps) {
  const {
    shoulderStarGeo,
    haunchStarGeo,
    spineStarGeo,
    sparkleGeo,
    thighStripeTopGeo,
    thighStripeLowGeo,
    dorsalBandGeo,
  } = useMemo(() => {
    const shoulderStarGeo = createFourPointStarGeometry(0.165, 0.105, 0.025, 0.015, 0.34);
    const haunchStarGeo = createFourPointStarGeometry(0.18, 0.11, 0.028, 0.016, 0.34);
    const spineStarGeo = createFourPointStarGeometry(0.11, 0.072, 0.018, 0.012, 0.30);
    const sparkleGeo = createFourPointStarGeometry(0.06, 0.04, 0.012, 0.011, 0.28);

    // Curved glowing tiger-cub stripes wrapping cleanly outside the rounded haunch thigh
    const thighTopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.20, 0.14),
      new THREE.Vector3(0.12, 0.02, -0.02),
      new THREE.Vector3(0.08, -0.22, -0.14),
    ]);
    const thighLowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.10, -0.16),
      new THREE.Vector3(0.10, -0.08, -0.28),
      new THREE.Vector3(0.06, -0.28, -0.34),
    ]);
    const thighStripeTopGeo = new THREE.TubeGeometry(thighTopCurve, 16, 0.022, 8, false);
    const thighStripeLowGeo = new THREE.TubeGeometry(thighLowCurve, 16, 0.018, 8, false);

    // Curved celestial dorsal stripe bridging across the lower back
    const dorsalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, -0.04, 0.0),
      new THREE.Vector3(0.0, 0.05, 0.02),
      new THREE.Vector3(0.28, -0.04, 0.0),
    ]);
    const dorsalBandGeo = new THREE.TubeGeometry(dorsalCurve, 18, 0.018, 8, false);

    return {
      shoulderStarGeo,
      haunchStarGeo,
      spineStarGeo,
      sparkleGeo,
      thighStripeTopGeo,
      thighStripeLowGeo,
      dorsalBandGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      shoulderStarGeo.dispose();
      haunchStarGeo.dispose();
      spineStarGeo.dispose();
      sparkleGeo.dispose();
      thighStripeTopGeo.dispose();
      thighStripeLowGeo.dispose();
      dorsalBandGeo.dispose();
    };
  }, [
    shoulderStarGeo,
    haunchStarGeo,
    spineStarGeo,
    sparkleGeo,
    thighStripeTopGeo,
    thighStripeLowGeo,
    dorsalBandGeo,
  ]);

  if (!visible) return null;

  const starMat = (
    <meshStandardMaterial
      color="#F5F0FF"
      emissive="#B894FF"
      emissiveIntensity={0.92}
      roughness={0.24}
      metalness={0.34}
    />
  );

  const stripeMat = (
    <meshStandardMaterial
      color="#E6DDFF"
      emissive="#9F72FF"
      emissiveIntensity={0.76}
      roughness={0.32}
      metalness={0.28}
    />
  );

  return (
    <group name="KenBodyMarkings">
      {/* Dorsal spine celestial bands & star trail along bare upper rump/back */}
      <mesh geometry={dorsalBandGeo} position={[0, 0.14, -0.94]} rotation={[0.18, 0, 0]}>
        {stripeMat}
      </mesh>
      <mesh geometry={dorsalBandGeo} position={[0, 0.06, -1.24]} rotation={[0.38, 0, 0]} scale={[0.84, 0.84, 0.84]}>
        {stripeMat}
      </mesh>
      <mesh geometry={spineStarGeo} position={[0, 0.18, -1.04]} rotation={[-Math.PI * 0.5 + 0.15, 0, 0]}>
        {starMat}
      </mesh>
      <mesh geometry={sparkleGeo} position={[0, 0.08, -1.36]} rotation={[-Math.PI * 0.5 + 0.45, 0, 0]}>
        {starMat}
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side} name={side === -1 ? 'KenBodyStarsLeft' : 'KenBodyStarsRight'}>
          {/* Proud unobstructed shoulder star */}
          <mesh
            geometry={shoulderStarGeo}
            position={[side * 0.84, -0.26, 0.28]}
            rotation={[0.06, side * 1.44, side * 0.10]}
          >
            {starMat}
          </mesh>

          {/* Proud unobstructed haunch/thigh celestial star */}
          <mesh
            geometry={haunchStarGeo}
            position={[side * 0.88, -0.44, -1.02]}
            rotation={[-0.08, side * 1.48, side * -0.08]}
          >
            {starMat}
          </mesh>

          {/* Companion sparkle on flank */}
          <mesh
            geometry={sparkleGeo}
            position={[side * 0.64, -0.34, -0.52]}
            rotation={[0, side * 1.54, 0]}
          >
            {starMat}
          </mesh>

          {/* Curved luminous silver-lavender tiger-cub stripes on outer haunch */}
          <group scale={[side, 1, 1]}>
            <mesh
              geometry={thighStripeTopGeo}
              position={[0.76, -0.48, -0.96]}
            >
              {stripeMat}
            </mesh>
            <mesh
              geometry={thighStripeLowGeo}
              position={[0.74, -0.52, -0.98]}
            >
              {stripeMat}
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
