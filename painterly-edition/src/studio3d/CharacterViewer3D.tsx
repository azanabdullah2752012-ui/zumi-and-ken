import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  CameraPresetId,
  CharacterSelection,
  KEN_HEAD_CAMERA_PRESETS,
  KenHeadPartVisibility,
  StudioPreviewAnim,
  ZUMI_HEAD_CAMERA_PRESETS,
  ZumiHeadAdjustments,
  ZumiPartVisibility,
} from '../characters/shared/types/characterTypes';
import { KenHead } from '../characters/ken/KenHead';
import { ZumiCharacter } from '../characters/zumi/ZumiCharacter';

interface CharacterViewer3DProps {
  activeCharacter: CharacterSelection;
  cameraPreset: CameraPresetId;
  cameraPresetNonce: number;
  zumiVisibility: ZumiPartVisibility;
  kenVisibility: KenHeadPartVisibility;
  adjustments: ZumiHeadAdjustments;
  previewAnim: StudioPreviewAnim;
  blinkSignal: number;
}

interface CameraRigProps {
  activeCharacter: CharacterSelection;
  presetId: CameraPresetId;
  presetNonce: number;
}

function CameraRig({ activeCharacter, presetId, presetNonce }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const presets = activeCharacter === 'ken' ? KEN_HEAD_CAMERA_PRESETS : ZUMI_HEAD_CAMERA_PRESETS;
  const targetPos = useRef(new THREE.Vector3(...presets[presetId].position));
  const targetLook = useRef(new THREE.Vector3(...presets[presetId].target));
  const transitioning = useRef(false);

  useEffect(() => {
    const preset = presets[presetId];
    targetPos.current.set(...preset.position);
    targetLook.current.set(...preset.target);
    transitioning.current = true;
  }, [activeCharacter, presetId, presetNonce, presets]);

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
  activeCharacter,
  cameraPreset,
  cameraPresetNonce,
  zumiVisibility,
  kenVisibility,
  adjustments,
  previewAnim,
  blinkSignal,
}: CharacterViewer3DProps) {
  const isKen = activeCharacter === 'ken';
  // Refined deep slate-charcoal backdrop for Ken so true #120D1F obsidian fur,
  // silver-white halo, and electric-violet eyes pop without purple color wash.
  const backdropColor = isKen ? '#24212F' : '#F1ECF7';

  return (
    <div className={`studio3d-canvas-wrap ${isKen ? 'is-ken-stage' : ''}`}>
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
          toneMappingExposure: isKen ? 1.12 : 1.04,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        {/* Soft studio backdrop tuned for each character's palette */}
        <color attach="background" args={[backdropColor]} />
        <fog attach="fog" args={[backdropColor, 9.5, 22]} />

        {/* Procedural offline PMREM studio environment */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="circle"
            intensity={isKen ? 2.6 : 2.4}
            color="#FFFDFB"
            position={[4, 5, 4]}
            scale={5}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={isKen ? 1.5 : 1.35}
            color={isKen ? '#DDE0EB' : '#E8DEFB'}
            position={[-5, 2.5, 2]}
            scale={[6, 4, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={isKen ? 1.9 : 1.15}
            color={isKen ? '#C8BFE0' : '#D9C8F7'}
            position={[0, 4, -5]}
            scale={7}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={isKen ? 0.65 : 0.55}
            color="#E8E6EE"
            position={[0, -3, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[12, 12, 1]}
          />
        </Environment>

        {/* Soft calibrated studio light rig */}
        <hemisphereLight args={[isKen ? '#EAE8F2' : '#F7F3FF', isKen ? '#2A2635' : '#CFC0E4', isKen ? 0.92 : 0.92]} />

        {/* Key directional soft light */}
        <directionalLight
          position={[4.2, 5.4, 5.0]}
          intensity={isKen ? 2.15 : 1.85}
          color={isKen ? '#FAF8F5' : '#FFF7EE'}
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

        {/* Neutral cool-slate fill light keeps obsidian planes sculptural without turning purple */}
        <directionalLight
          position={[-4.5, 1.8, 3.0]}
          intensity={isKen ? 0.95 : 0.62}
          color={isKen ? '#D6D8E4' : '#DCCEF7'}
        />

        {/* Subtle pale-lavender rim light strictly for crisp silhouette separation */}
        <directionalLight
          position={[0.4, 2.8, -5.0]}
          intensity={isKen ? 1.55 : 0.95}
          color={isKen ? '#CFC5E8' : '#EADFFF'}
        />

        {/* Subtle neutral bounce light from studio floor */}
        <directionalLight
          position={[0, -3.2, 2.0]}
          intensity={isKen ? 0.48 : 0.3}
          color={isKen ? '#CFCBD8' : '#EFE1EE'}
        />

        {isKen ? (
          <>
            <KenHead
              visibility={kenVisibility}
              previewAnim={previewAnim}
              blinkSignal={blinkSignal}
            />
            <ContactShadows
              position={[0, -0.92, 0]}
              opacity={0.34}
              scale={6.0}
              blur={2.4}
              far={3.4}
              color="#22143A"
            />
          </>
        ) : (
          <>
            {/* Complete Modular 3D Zumi (Approved Head + Full Body Sculpt) */}
            <ZumiCharacter
              visibility={zumiVisibility}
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
          </>
        )}

        <CameraRig
          activeCharacter={activeCharacter}
          presetId={cameraPreset}
          presetNonce={cameraPresetNonce}
        />
      </Canvas>
    </div>
  );
}
