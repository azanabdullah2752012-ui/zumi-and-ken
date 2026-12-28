import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  CameraPresetId,
  StudioPreviewAnim,
  ZUMI_HEAD_CAMERA_PRESETS,
  ZumiHeadAdjustments,
  ZumiPartVisibility,
} from '../characters/shared/types/characterTypes';
import { ZumiCharacter } from '../characters/zumi/ZumiCharacter';

interface CharacterViewer3DProps {
  cameraPreset: CameraPresetId;
  cameraPresetNonce: number;
  visibility: ZumiPartVisibility;
  adjustments: ZumiHeadAdjustments;
  previewAnim: StudioPreviewAnim;
  blinkSignal: number;
}

interface CameraRigProps {
  presetId: CameraPresetId;
  presetNonce: number;
}

function CameraRig({ presetId, presetNonce }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const targetPos = useRef(new THREE.Vector3(...ZUMI_HEAD_CAMERA_PRESETS[presetId].position));
  const targetLook = useRef(new THREE.Vector3(...ZUMI_HEAD_CAMERA_PRESETS[presetId].target));
  const transitioning = useRef(false);

  useEffect(() => {
    const preset = ZUMI_HEAD_CAMERA_PRESETS[presetId];
    targetPos.current.set(...preset.position);
    targetLook.current.set(...preset.target);
    transitioning.current = true;
  }, [presetId, presetNonce]);

  useFrame((_, delta) => {
    if (!transitioning.current || !controlsRef.current) return;
    const lerpSpeed = Math.min(1, delta * 7.5);
    camera.position.lerp(targetPos.current, lerpSpeed);
    controlsRef.current.target.lerp(targetLook.current, lerpSpeed);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(targetPos.current) < 0.015 &&
      controlsRef.current.target.distanceTo(targetLook.current) < 0.015
    ) {
      transitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={2.2}
      maxDistance={11.0}
      maxPolarAngle={Math.PI * 0.72}
      minPolarAngle={Math.PI * 0.12}
      onStart={() => {
        transitioning.current = false;
      }}
    />
  );
}

export function CharacterViewer3D({
  cameraPreset,
  cameraPresetNonce,
  visibility,
  adjustments,
  previewAnim,
  blinkSignal,
}: CharacterViewer3DProps) {
  return (
    <div className="studio3d-canvas-wrap">
      <Canvas
        shadows="soft"
        dpr={[1, 2]}
        camera={{
          position: ZUMI_HEAD_CAMERA_PRESETS.threeQuarter.position,
          fov: 35,
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        {/* Soft neutral light lavender / warm cream studio backdrop */}
        <color attach="background" args={['#F1ECF7']} />
        <fog attach="fog" args={['#F1ECF7', 9.5, 22]} />

        {/* Procedural offline PMREM studio environment for eye cornea, horn crystal & velvety fur sheen */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#FFFBF5"
            position={[4, 5, 4]}
            scale={5}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.35}
            color="#E8DEFB"
            position={[-5, 2.5, 2]}
            scale={[6, 4, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.15}
            color="#D9C8F7"
            position={[0, 4, -5]}
            scale={7}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.55}
            color="#EFE8F4"
            position={[0, -3, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[12, 12, 1]}
          />
        </Environment>

        {/* Soft calibrated studio light rig */}
        <hemisphereLight args={['#F7F3FF', '#D5C7E8', 0.92]} />

        {/* Key directional soft light (top-right-front raking light for sculpted fur volume) */}
        <directionalLight
          position={[4.2, 5.4, 5.0]}
          intensity={1.85}
          color="#FFF7EE"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={16}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
          shadow-bias={-0.00025}
          shadow-normalBias={0.025}
        />

        {/* Soft cool-lavender fill from left */}
        <directionalLight position={[-4.5, 1.8, 3.0]} intensity={0.62} color="#DCCEF7" />

        {/* Crisp gentle rim light separating dark indigo silhouette from soft backdrop */}
        <directionalLight position={[0.4, 2.8, -5.0]} intensity={0.95} color="#EADFFF" />

        {/* Subtle warm bounce light from studio floor */}
        <directionalLight position={[0, -3.2, 2.0]} intensity={0.3} color="#EFE1EE" />

        {/* Complete Modular 3D Zumi (Approved Head + Full Body Sculpt) */}
        <ZumiCharacter
          visibility={visibility}
          adjustments={adjustments}
          previewAnim={previewAnim}
          blinkSignal={blinkSignal}
        />

        {/* Grounded contact shadow beneath Zumi's seated body & paws */}
        <ContactShadows
          position={[0, -1.29, -0.05]}
          opacity={0.38}
          scale={7.2}
          blur={2.1}
          far={3.8}
          color="#3A2859"
        />

        <CameraRig presetId={cameraPreset} presetNonce={cameraPresetNonce} />
      </Canvas>
    </div>
  );
}
