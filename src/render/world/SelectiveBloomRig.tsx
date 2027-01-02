import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

interface SelectiveBloomRigProps {
  enabled: boolean;
}

/**
 * Lightweight built-in Three.js post-processing pipeline (`EffectComposer` + `UnrealBloomPass` + `OutputPass`).
 * Zero extra npm packages! Uses a high threshold (0.90) so ONLY emissive accents (lanterns, fairy bulbs,
 * Starlight Ridge crystal, Crystal Arch, Moonlight Falls, fireflies, stars) bloom warmly while keeping
 * Zumi, Ken, and daytime grass razor-crisp and unwashed.
 */
export function SelectiveBloomRig({ enabled }: SelectiveBloomRigProps) {
  const { gl, scene, camera, size } = useThree();

  const composer = useMemo(() => {
    const ec = new EffectComposer(gl);
    ec.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    ec.setSize(size.width, size.height);
    ec.addPass(new RenderPass(scene, camera));
    // Half-resolution bloom pass: ~4× faster with strict emissive-only threshold!
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(size.width / 2)), Math.max(1, Math.floor(size.height / 2))),
      0.16, // subtle crisp glow (never bleaches white blankets or grass!)
      0.38, // tight halo
      1.08  // strict HDR threshold: ONLY bright emissives bloom!
    );
    ec.addPass(bloom);
    ec.addPass(new OutputPass());
    return ec;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size.width, size.height]);

  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  // Run composer instead of default render when enabled (priority 1)
  useFrame(() => {
    if (enabled) {
      composer.render();
    }
  }, enabled ? 1 : 0);

  return null;
}
