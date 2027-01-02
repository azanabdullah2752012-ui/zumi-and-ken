import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { SimulationEngine } from '../../game/core/SimulationEngine';

interface SceneEnvironmentRigProps {
  sim: SimulationEngine;
}

/**
 * Mandatory r155+ IBL Environment Rig (`PMREMGenerator` + `RoomEnvironment`, sigma = 0.04).
 * Gives clearcoat walnut wood, brushed brass oarlocks, crystals, water, and character
 * eyes/halos authentic soft environment reflections, dynamically modulated by day/night.
 */
export function SceneEnvironmentRig({ sim }: SceneEnvironmentRigProps) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const rt = pmrem.fromScene(roomEnv, 0.04);

    scene.environment = rt.texture;
    if ('environmentIntensity' in scene) {
      (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = 0.52;
    }

    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === rt.texture) {
        scene.environment = null;
      }
      rt.dispose();
    };
  }, [gl, scene]);

  useFrame(() => {
    if (!('environmentIntensity' in scene)) return;
    const isNight = sim.clock.phaseId === 'night';
    const isTwilight = sim.clock.phaseId === 'twilight' || sim.clock.phaseId === 'dawn';
    const isGolden = sim.clock.phaseId === 'golden' || sim.clock.phaseId === 'sunset';
    const target = isNight ? 0.14 : isTwilight ? 0.22 : isGolden ? 0.28 : 0.3;
    const s = scene as THREE.Scene & { environmentIntensity: number };
    s.environmentIntensity += (target - s.environmentIntensity) * 0.05;
  });

  return null;
}
