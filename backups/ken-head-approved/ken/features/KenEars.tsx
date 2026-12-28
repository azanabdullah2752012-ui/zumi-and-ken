import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createCurvedFurLockGeometry } from './kenFurUtils';

interface KenEarsProps {
  visible?: boolean;
  earFlick?: number;
  furBumpMap?: THREE.CanvasTexture;
  furRoughnessMap?: THREE.CanvasTexture;
}

/**
 * KEN — EXTRA-LONG SWEPT-BACK LYNX / FENNEC EARS
 *
 * Obsidian outer shell with sculptural concavity, lynx ear-tip tufts,
 * plum-to-silver-lavender inner hollow, and layered billowing silver-lavender plumes.
 */
export function KenEars({
  visible = true,
  earFlick = 0,
  furBumpMap,
  furRoughnessMap,
}: KenEarsProps) {
  const { outerEarGeo, innerEarGeo, tipTuftGeo, plumeMainGeo, plumeMidGeo, plumeLowGeo } =
    useMemo(() => {
      // Sculpted elongated curved outer ear shell
      const lengthSegs = 22;
      const radialSegs = 20;
      const buildEarShell = (
        len: number,
        baseW: number,
        depth: number,
        concave: number,
        zOffset: number
      ) => {
        const pos: number[] = [];
        const uvs: number[] = [];
        const idx: number[] = [];

        for (let i = 0; i <= lengthSegs; i++) {
          const t = i / lengthSegs;
          // Broad feline-lynx base tapering gracefully into a sharp elongated tip
          const widthScale = Math.pow(Math.max(0, 1 - t), 0.78) * (1 + Math.sin(t * Math.PI) * 0.24);
          const w = Math.max(0.008, baseW * widthScale);
          const d = Math.max(0.006, depth * (1 - t * 0.76));
          const sweepBack = -0.34 * t * t;
          const sweepOut = 0.22 * t * t;

          for (let j = 0; j <= radialSegs; j++) {
            const v = j / radialSegs;
            const theta = v * Math.PI * 2;
            const ct = Math.cos(theta);
            const st = Math.sin(theta);

            let x = ct * w + sweepOut;
            let z = st * d + sweepBack + zOffset;
            // Carve natural forward-facing concave hollow into the ear front (+Z)
            if (st > 0) {
              z -= st * st * concave * (1 - Math.abs(ct) * 0.45) * Math.sin(t * Math.PI);
            }
            const y = t * len;
            pos.push(x, y, z);
            uvs.push(v, t);
          }
        }

        const stride = radialSegs + 1;
        for (let i = 0; i < lengthSegs; i++) {
          for (let j = 0; j < radialSegs; j++) {
            const a = i * stride + j;
            const b = (i + 1) * stride + j;
            const c = (i + 1) * stride + (j + 1);
            const d = i * stride + (j + 1);
            // Outward CCW winding so outer obsidian ear shell is SOLID (no white bleed-through!)
            idx.push(a, b, d);
            idx.push(b, c, d);
          }
        }

        const tipCenter = pos.length / 3;
        pos.push(0.22, len + 0.015, -0.34 + zOffset);
        uvs.push(0.5, 1);
        const topRing = lengthSegs * stride;
        for (let j = 0; j < radialSegs; j++) {
          idx.push(tipCenter, topRing + j, topRing + j + 1);
        }

        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
      };

      const outerEarGeo = buildEarShell(1.42, 0.36, 0.18, 0.11, 0);
      const innerEarGeo = buildEarShell(1.08, 0.20, 0.042, 0.04, 0.095);

      // Subtle sharp lynx tip tuft
      const tipTuftGeo = createCurvedFurLockGeometry({
        length: 0.22,
        baseWidth: 0.042,
        baseThickness: 0.028,
        bendX: 0.04,
        bendZ: -0.08,
        tipPinch: 0.01,
      });

      // Layered billowing silver-lavender inner ear plumes tucked cleanly inside the ear bowl
      const plumeMainGeo = createCurvedFurLockGeometry({
        length: 0.46,
        baseWidth: 0.085,
        baseThickness: 0.036,
        bendX: 0.06,
        bendZ: 0.12,
        tipPinch: 0.025,
        ridgeAmp: 0.10,
      });
      const plumeMidGeo = createCurvedFurLockGeometry({
        length: 0.36,
        baseWidth: 0.070,
        baseThickness: 0.030,
        bendX: -0.02,
        bendZ: 0.11,
        tipPinch: 0.03,
        ridgeAmp: 0.09,
      });
      const plumeLowGeo = createCurvedFurLockGeometry({
        length: 0.28,
        baseWidth: 0.062,
        baseThickness: 0.026,
        bendX: 0.04,
        bendZ: 0.09,
        tipPinch: 0.035,
      });

      return { outerEarGeo, innerEarGeo, tipTuftGeo, plumeMainGeo, plumeMidGeo, plumeLowGeo };
    }, []);

  useEffect(() => {
    return () => {
      outerEarGeo.dispose();
      innerEarGeo.dispose();
      tipTuftGeo.dispose();
      plumeMainGeo.dispose();
      plumeMidGeo.dispose();
      plumeLowGeo.dispose();
    };
  }, [outerEarGeo, innerEarGeo, tipTuftGeo, plumeMainGeo, plumeMidGeo, plumeLowGeo]);

  if (!visible) return null;

  const renderEar = (side: -1 | 1) => {
    const flick = side === 1 ? earFlick : -earFlick * 0.6;
    return (
      <group
        key={side}
        name={side === -1 ? 'KenEarLeft' : 'KenEarRight'}
        position={[side * 0.62, 0.66, -0.08]}
        rotation={[-0.24 + flick * 0.05, side * 0.36, side * (-0.54 + flick * 0.08)]}
        scale={[side, 1, 1]}
      >
        {/* Obsidian outer sculpted lynx-fennec ear */}
        <mesh geometry={outerEarGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#120D1F"
            roughness={0.82}
            metalness={0.04}
            sheen={0.72}
            sheenColor="#7653D6"
            sheenRoughness={0.56}
            bumpMap={furBumpMap}
            bumpScale={0.015}
            roughnessMap={furRoughnessMap}
          />
        </mesh>

        {/* Sculpted silver-lavender concave inner ear bowl */}
        <mesh geometry={innerEarGeo} position={[-0.015, 0.10, 0.015]} receiveShadow>
          <meshPhysicalMaterial
            color="#AEA0D4"
            roughness={0.88}
            metalness={0.0}
            sheen={0.55}
            sheenColor="#EDE6FF"
            sheenRoughness={0.62}
            emissive="#4A3678"
            emissiveIntensity={0.14}
          />
        </mesh>

        {/* Delicate lynx tip tuft */}
        <mesh
          geometry={tipTuftGeo}
          position={[0.20, 1.35, -0.31]}
          rotation={[-0.26, 0.15, -0.18]}
          castShadow
        >
          <meshPhysicalMaterial
            color="#171026"
            roughness={0.82}
            sheen={0.65}
            sheenColor="#845EE8"
          />
        </mesh>

        {/* Billowing silver-lavender inner ear plumes tucked cleanly inside front bowl */}
        <group position={[-0.04, 0.22, 0.14]}>
          <mesh
            geometry={plumeMainGeo}
            rotation={[0.34, 0.26, -0.58]}
            scale={[0.72, 0.76, 0.72]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#DDD4F5"
              roughness={0.84}
              sheen={0.6}
              sheenColor="#FFFFFF"
              emissive="#8F78C8"
              emissiveIntensity={0.14}
            />
          </mesh>
          <mesh
            geometry={plumeMidGeo}
            position={[0.04, 0.10, 0.01]}
            rotation={[0.38, 0.16, -0.70]}
            scale={[0.70, 0.72, 0.70]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#CEC1EE"
              roughness={0.84}
              sheen={0.55}
              sheenColor="#F6F1FF"
            />
          </mesh>
          <mesh
            geometry={plumeLowGeo}
            position={[0.06, 0.02, 0.02]}
            rotation={[0.30, 0.28, -0.80]}
            scale={[0.68, 0.70, 0.68]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#B8A7DE"
              roughness={0.86}
              sheen={0.5}
              sheenColor="#F2ECFF"
            />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group name="KenEars">
      {renderEar(-1)}
      {renderEar(1)}
    </group>
  );
}
