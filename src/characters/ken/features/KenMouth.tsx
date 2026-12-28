import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface KenMouthProps {
  visible?: boolean;
}

/**
 * KEN — FACIAL FEATURES MILESTONE V1: KenMouth.tsx
 * Clear central philtrum, small understated calm feline mouth line
 * (quietly regal juvenile poise — no exaggerated grin or snarl),
 * and subtle lower lip/chin transition resting flush on the V6 muzzle.
 */
export function KenMouth({ visible = true }: KenMouthProps) {
  const { philtrumGeo, leftMouthGeo, rightMouthGeo, chinLipGeo } = useMemo(() => {
    // Crisp central philtrum descending smoothly from nose base
    const philCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.008, 0.018),
      new THREE.Vector3(0, -0.048, 0.024),
    ]);
    const philtrumGeo = new THREE.TubeGeometry(philCurve, 8, 0.008, 8, false);

    // Happy, proud, serene royal :3 cat smile staying cleanly IN FRONT of the muzzle pads!
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.052, 0.026),
      new THREE.Vector3(-0.070, -0.074, 0.036),
      new THREE.Vector3(-0.145, -0.028, 0.022),
      new THREE.Vector3(-0.172, 0.008, 0.006),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.052, 0.026),
      new THREE.Vector3(0.070, -0.074, 0.036),
      new THREE.Vector3(0.145, -0.028, 0.022),
      new THREE.Vector3(0.172, 0.008, 0.006),
    ]);
    const leftMouthGeo = new THREE.TubeGeometry(leftCurve, 14, 0.0088, 8, false);
    const rightMouthGeo = new THREE.TubeGeometry(rightCurve, 14, 0.0088, 8, false);

    // Subtle soft lower lip/chin pad blending naturally beneath the mouth center
    const chinLipGeo = new THREE.SphereGeometry(1, 20, 16);
    chinLipGeo.scale(0.115, 0.052, 0.060);

    return { philtrumGeo, leftMouthGeo, rightMouthGeo, chinLipGeo };
  }, []);

  useEffect(() => {
    return () => {
      philtrumGeo.dispose();
      leftMouthGeo.dispose();
      rightMouthGeo.dispose();
      chinLipGeo.dispose();
    };
  }, [philtrumGeo, leftMouthGeo, rightMouthGeo, chinLipGeo]);

  if (!visible) return null;

  return (
    <group name="KenMouth" position={[0, -0.142, 1.028]} rotation={[0.06, 0, 0]}>
      <mesh geometry={philtrumGeo}>
        <meshStandardMaterial color="#735AA6" emissive="#583E91" emissiveIntensity={0.28} roughness={0.55} />
      </mesh>
      <mesh geometry={leftMouthGeo}>
        <meshStandardMaterial color="#735AA6" emissive="#583E91" emissiveIntensity={0.28} roughness={0.55} />
      </mesh>
      <mesh geometry={rightMouthGeo}>
        <meshStandardMaterial color="#735AA6" emissive="#583E91" emissiveIntensity={0.28} roughness={0.55} />
      </mesh>

      {/* Subtle lower lip/chin transition */}
      <mesh geometry={chinLipGeo} position={[0, -0.105, -0.022]} receiveShadow>
        <meshPhysicalMaterial
          color="#191229"
          roughness={0.86}
          sheen={0.55}
          sheenColor="#6A4DC2"
        />
      </mesh>
    </group>
  );
}
