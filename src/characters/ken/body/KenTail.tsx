import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCurvedFurLockGeometry } from '../features/kenFurUtils';

interface KenTailProps {
  visible?: boolean;
  animate?: boolean;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

/**
 * KEN — HIGH SOARING S-CURVED TAIL + BOLD ELECTRIC-VIOLET FLAME PLUME
 * Stands clearly visible above & behind the standing haunches and wings.
 */
export function KenTail({
  visible = true,
  animate = true,
  furBumpMap,
  furRoughnessMap,
}: KenTailProps) {
  const tailRef = useRef<THREE.Group>(null);
  const plumeRef = useRef<THREE.Group>(null);

  const { tailGeo, flameMainGeo, flameSideGeo, flameCoreGeo } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.28, 0.08, -0.52),
      new THREE.Vector3(0.68, 0.42, -0.96),
      new THREE.Vector3(0.92, 1.02, -1.22),
      new THREE.Vector3(0.62, 1.56, -1.32),
      new THREE.Vector3(0.28, 1.92, -1.34),
    ]);

    const segs = 38;
    const radSegs = 16;
    const pos: number[] = [];
    const uvs: number[] = [];
    const idx: number[] = [];
    const frames = curve.computeFrenetFrames(segs, false);

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = curve.getPoint(t);
      const r = THREE.MathUtils.lerp(0.165, 0.065, Math.pow(t, 0.80));
      const N = frames.normals[i];
      const B = frames.binormals[i];
      for (let j = 0; j <= radSegs; j++) {
        const v = j / radSegs;
        const theta = v * Math.PI * 2;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        pos.push(
          p.x + (N.x * ct + B.x * st) * r,
          p.y + (N.y * ct + B.y * st) * r,
          p.z + (N.z * ct + B.z * st) * r
        );
        uvs.push(v, t);
      }
    }

    const stride = radSegs + 1;
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radSegs; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + (j + 1);
        const d = i * stride + (j + 1);
        idx.push(a, b, d);
        idx.push(b, c, d);
      }
    }

    const tailGeo = new THREE.BufferGeometry();
    tailGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    tailGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    tailGeo.setIndex(idx);
    tailGeo.computeVertexNormals();

    const flameMainGeo = createCurvedFurLockGeometry({
      length: 0.78,
      baseWidth: 0.19,
      baseThickness: 0.12,
      bendX: -0.14,
      bendZ: -0.10,
      tipPinch: 0.012,
      twist: 0.35,
      ridgeAmp: 0.16,
    });
    const flameSideGeo = createCurvedFurLockGeometry({
      length: 0.56,
      baseWidth: 0.14,
      baseThickness: 0.085,
      bendX: 0.10,
      bendZ: -0.08,
      tipPinch: 0.012,
      twist: -0.25,
    });
    const flameCoreGeo = createCurvedFurLockGeometry({
      length: 0.46,
      baseWidth: 0.10,
      baseThickness: 0.072,
      bendX: -0.04,
      bendZ: -0.06,
      tipPinch: 0.015,
    });

    return { tailGeo, flameMainGeo, flameSideGeo, flameCoreGeo };
  }, []);

  useEffect(() => {
    return () => {
      tailGeo.dispose();
      flameMainGeo.dispose();
      flameSideGeo.dispose();
      flameCoreGeo.dispose();
    };
  }, [tailGeo, flameMainGeo, flameSideGeo, flameCoreGeo]);

  useFrame((state) => {
    if (!animate) return;
    const t = state.clock.getElapsedTime();
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 1.15) * 0.12;
      tailRef.current.rotation.z = Math.cos(t * 0.85) * 0.03;
    }
    if (plumeRef.current) {
      const s = 1 + Math.sin(t * 4.2) * 0.07;
      plumeRef.current.scale.set(s, 1 + Math.cos(t * 3.6) * 0.08, s);
    }
  });

  if (!visible) return null;

  return (
    <group ref={tailRef} name="KenTail" position={[0, -0.44, -1.56]}>
      <mesh geometry={tailGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#120D1F"
          roughness={0.82}
          metalness={0.04}
          sheen={0.78}
          sheenColor="#7C56DE"
          sheenRoughness={0.54}
          bumpMap={furBumpMap}
          bumpScale={0.014}
          roughnessMap={furRoughnessMap}
        />
      </mesh>

      <group ref={plumeRef} position={[0.28, 1.88, -1.34]} rotation={[-0.08, -0.18, 0.28]}>
        <mesh geometry={flameMainGeo}>
          <meshStandardMaterial
            color="#B58AFF"
            emissive="#8342FF"
            emissiveIntensity={1.15}
            transparent
            opacity={0.90}
            roughness={0.28}
          />
        </mesh>
        <mesh geometry={flameSideGeo} position={[0.04, 0.04, 0.02]} rotation={[0.14, 0.32, -0.34]}>
          <meshStandardMaterial
            color="#C9A8FF"
            emissive="#985CFF"
            emissiveIntensity={1.0}
            transparent
            opacity={0.78}
            roughness={0.28}
          />
        </mesh>
        <mesh geometry={flameCoreGeo} position={[0, 0.02, 0.02]}>
          <meshBasicMaterial color="#F2E6FF" transparent opacity={0.92} />
        </mesh>
      </group>
    </group>
  );
}
