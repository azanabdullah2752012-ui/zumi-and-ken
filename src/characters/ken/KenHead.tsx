import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_KEN_VISIBILITY,
  KenHeadPartVisibility,
  StudioPreviewAnim,
} from '../shared/types/characterTypes';
import { createPlushFurMaps } from '../shared/materials/furTextures';
import { KenCheekRuffs } from './features/KenCheekRuffs';
import { KenEars } from './features/KenEars';
import { KenEyes } from './features/KenEyes';
import { KenForeheadFur } from './features/KenForeheadFur';
import { KenHalo } from './features/KenHalo';
import { KenMouth } from './features/KenMouth';
import { KenMuzzle } from './features/KenMuzzle';
import { KenNose } from './features/KenNose';
import { KenStarMarkings } from './features/KenStarMarkings';
import { createKenRegalSkullGeometry } from './kenSkullGeometry';

interface KenHeadProps {
  previewAnim?: StudioPreviewAnim;
  blinkSignal?: number;
  forceEyesClosed?: boolean;
  visibility?: KenHeadPartVisibility;
}

/**
 * KEN — COHESIVE 3D HEAD SILHOUETTE (VOID-BORN BABY MYTHICAL FELINE)
 *
 * Unifies:
 *  - Clean watertight V6 lion-tiger cub skull wrapped in obsidian velvet fur (#120D1F)
 *  - Solid 3D glowing electric-violet feline eyes + sleek fitted obsidian eyelid shells
 *  - Extra-long swept-back lynx/fennec ears with silver-lavender inner plumes
 *  - Messy spiky obsidian forehead bangs
 *  - Horizontal swept-out feline cheek ruffs
 *  - Crisp silver-lavender celestial star markings
 *  - Thin floating tilted silver-white elliptical halo
 */
export function KenHead({
  previewAnim = 'idle',
  blinkSignal = 0,
  forceEyesClosed = false,
  visibility = DEFAULT_KEN_VISIBILITY,
}: KenHeadProps) {
  const headRef = useRef<THREE.Group>(null);
  const skullGeo = useMemo(() => createKenRegalSkullGeometry(), []);
  const furMaps = useMemo(() => createPlushFurMaps(), []);

  const [eyelidOpen, setEyelidOpen] = useState(1);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [earFlick, setEarFlick] = useState(0);
  const manualBlinkRef = useRef(0);
  const lastSignalRef = useRef(blinkSignal);
  const stateRef = useRef({ eyelidOpen: 1, lx: 0, ly: 0, flick: 0 });

  useEffect(() => {
    if (blinkSignal !== lastSignalRef.current) {
      lastSignalRef.current = blinkSignal;
      manualBlinkRef.current = 0.001;
    }
  }, [blinkSignal]);

  useEffect(() => {
    return () => {
      skullGeo.dispose();
      furMaps.dispose();
    };
  }, [skullGeo, furMaps]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const lookActive = previewAnim === 'lookAround';

    // Gentle regal breathing & curious head sway
    if (headRef.current) {
      headRef.current.position.y = 0.06 + Math.sin(t * 1.6) * 0.024;
      headRef.current.rotation.y = lookActive ? Math.sin(t * 1.2) * 0.24 : Math.sin(t * 0.7) * 0.06;
      headRef.current.rotation.x = lookActive ? Math.sin(t * 0.9) * 0.07 : Math.sin(t * 1.1) * 0.02;
      headRef.current.rotation.z = Math.sin(t * 0.65) * 0.025;
    }

    // Smooth blink envelope (respects sleep mode forceEyesClosed!)
    let nextOpen = 1;
    if (forceEyesClosed) {
      nextOpen = 0;
    } else if (manualBlinkRef.current > 0) {
      manualBlinkRef.current += delta;
      const p = manualBlinkRef.current / 0.24;
      if (p >= 1) {
        manualBlinkRef.current = 0;
        nextOpen = 1;
      } else {
        nextOpen = Math.abs(Math.cos(p * Math.PI));
      }
    } else if (previewAnim === 'blink') {
      const cycle = t % 1.4;
      nextOpen = cycle < 0.24 ? Math.abs(Math.cos((cycle / 0.24) * Math.PI)) : 1;
    } else {
      const cycle = t % 4.6;
      nextOpen = cycle > 4.35 ? Math.abs(Math.cos(((cycle - 4.35) / 0.25) * Math.PI)) : 1;
    }

    const nextLx = lookActive ? Math.sin(t * 1.2) * 0.75 : Math.sin(t * 0.8) * 0.14;
    const nextLy = lookActive ? Math.sin(t * 0.9) * 0.35 : Math.sin(t * 0.5) * 0.06;
    const nextFlick = Math.pow(Math.max(0, Math.sin(t * 1.15)), 10) * 0.65;

    if (Math.abs(nextOpen - stateRef.current.eyelidOpen) > 0.015) {
      stateRef.current.eyelidOpen = nextOpen;
      setEyelidOpen(nextOpen);
    }
    if (
      Math.abs(nextLx - stateRef.current.lx) > 0.02 ||
      Math.abs(nextLy - stateRef.current.ly) > 0.02
    ) {
      stateRef.current.lx = nextLx;
      stateRef.current.ly = nextLy;
      setLook({ x: nextLx, y: nextLy });
    }
    if (Math.abs(nextFlick - stateRef.current.flick) > 0.02) {
      stateRef.current.flick = nextFlick;
      setEarFlick(nextFlick);
    }
  });

  return (
    <group ref={headRef} name="KenHeadFullSilhouette" position={[0, 0.06, 0]}>
      {/* Watertight V6 lion-tiger cub skull wrapped in obsidian velvet fur (#120D1F) */}
      {visibility.head && (
        <mesh name="KenObsidianHeadBase" geometry={skullGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#120D1F"
            roughness={0.84}
            metalness={0.04}
            sheen={0.76}
            sheenColor="#7652D6"
            sheenRoughness={0.56}
            bumpMap={furMaps.bumpMap}
            bumpScale={0.016}
            roughnessMap={furMaps.roughnessMap}
          />
        </mesh>
      )}

      {/* Solid 3D electric-violet feline eyes with sleek fitted obsidian eyelids */}
      <KenEyes
        visible={visibility.eyes}
        eyelidOpen={eyelidOpen}
        lookX={look.x}
        lookY={look.y}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Broad obsidian cub muzzle, dark violet-charcoal nose & calm understated mouth */}
      <KenMuzzle visible={visibility.head} />
      <KenNose visible={visibility.head} />
      <KenMouth visible={visibility.head} />

      {/* Extra-long swept-back lynx/fennec ears + silver-lavender plumes */}
      <KenEars
        visible={visibility.ears}
        earFlick={earFlick}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Messy spiky obsidian forehead bangs */}
      <KenForeheadFur
        visible={visibility.foreheadFur}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Horizontal swept-out feline cheek ruffs */}
      <KenCheekRuffs
        visible={visibility.cheekRuffs}
        furBumpMap={furMaps.bumpMap}
        furRoughnessMap={furMaps.roughnessMap}
      />

      {/* Integrated silver-lavender 4-point celestial star markings */}
      <KenStarMarkings visible={visibility.starMarkings} />

      {/* Thin floating tilted elliptical silver-white halo */}
      <KenHalo visible={visibility.halo} />
    </group>
  );
}
