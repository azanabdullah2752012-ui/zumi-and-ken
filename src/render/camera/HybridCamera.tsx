import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, WORLD_PLAY_RADIUS } from '../../game/world/TerrainHeightfield';
import { getStructureAt } from '../../game/world/StructureRegistry';
import type { SimulationEngine } from '../../game/core/SimulationEngine';
import type { CameraMode, FocusTarget, InputRouter } from '../input/InputRouter';

export type CameraPerspective = 'third' | 'second' | 'first';

interface HybridCameraProps {
  sim: SimulationEngine;
  input: InputRouter;
  mode: CameraMode;
  perspective: CameraPerspective;
  cameraLocked: boolean;
  cameraYawRef: React.MutableRefObject<number>;
  focusTarget: FocusTarget | null;
  onClearFocus: () => void;
}

/**
 * Hybrid Follow (Mode A) + Free Observation (Mode B) camera:
 * - Supports 1st Person (eye-level exploration), 2nd Person (front-facing companion view),
 *   and 3rd Person (trailing/orbit chase view) via C key or HUD button.
 * - Automatically tightens & lowers indoors inside Cozy Home, Woodland Cottage,
 *   Garden Shelter, and Scenic Lookout for true interior exploration.
 * - Exposes live `cameraYawRef` so Follow movement is strictly camera-relative!
 * - Toggleable Camera Lock (V), Right/Middle-drag orbit, scroll zoom, terrain clamp.
 */
export function HybridCamera({
  sim,
  input,
  mode,
  perspective,
  cameraLocked,
  cameraYawRef,
  focusTarget,
  onClearFocus,
}: HybridCameraProps) {
  const { camera, gl } = useThree();
  const pitchRef = useRef(0.42);
  const fpsPitchRef = useRef(0.0);
  const distRef = useRef(10.5);
  const bobPhaseRef = useRef(0);
  const obsLook = useRef(new THREE.Vector3(0, 1.2, 2));
  const tmpPos = useRef(new THREE.Vector3());
  const tmpLook = useRef(new THREE.Vector3());
  const dragging = useRef(false);
  const lastPtr = useRef({ x: 0, y: 0 });
  const hoverNorm = useRef({ x: 0, y: 0, active: false });

  const lastPerspRef = useRef<CameraPerspective>(perspective);

  useEffect(() => {
    if (lastPerspRef.current !== perspective) {
      if (perspective === 'first') {
        // Face the exact direction the player is already looking, at a level eye horizon
        cameraYawRef.current = sim.player.yaw + Math.PI;
        fpsPitchRef.current = 0.0;
      } else if (lastPerspRef.current === 'first') {
        if (document.pointerLockElement) document.exitPointerLock?.();
        pitchRef.current = 0.42;
      }
      lastPerspRef.current = perspective;
    }
  }, [perspective, cameraYawRef, sim]);

  useEffect(() => {
    const el = gl.domElement;
    const onDown = (e: PointerEvent) => {
      // Easy Left-drag OR Right-drag look in 1st Person (no mouse capture trap!)
      if (e.button === 2 || e.button === 1 || (perspective === 'first' && mode === 'follow' && e.button === 0)) {
        dragging.current = true;
        input.dragActive = true;
        lastPtr.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onMove = (e: PointerEvent) => {
      // Track normalized cursor position for effortless zero-click hover look in 1st Person
      hoverNorm.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      hoverNorm.current.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      hoverNorm.current.active = true;

      if (!dragging.current) return;
      const dx = e.clientX - lastPtr.current.x;
      const dy = e.clientY - lastPtr.current.y;
      lastPtr.current = { x: e.clientX, y: e.clientY };

      if (perspective === 'first' && mode === 'follow') {
        cameraYawRef.current -= dx * 0.0048;
        fpsPitchRef.current = THREE.MathUtils.clamp(fpsPitchRef.current - dy * 0.0042, -1.05, 0.95);
        return;
      }
      cameraYawRef.current -= dx * 0.0055;
      const minP = mode === 'follow' ? 0.08 : -0.22;
      const maxP = mode === 'follow' ? 1.12 : 1.38;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.005, minP, maxP);
    };
    const onUp = () => {
      dragging.current = false;
      input.dragActive = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (perspective === 'first' && mode === 'follow') return;
      const maxD = mode === 'follow' ? 16 : 28;
      const minD = mode === 'follow' ? 4.5 : 2.8;
      distRef.current = THREE.MathUtils.clamp(distRef.current + e.deltaY * 0.01, minD, maxD);
    };
    const onContext = (e: MouseEvent) => e.preventDefault();

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('contextmenu', onContext);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('contextmenu', onContext);
    };
  }, [gl, input, mode, perspective, cameraYawRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.pow(0.015, dt);

    if (mode === 'follow') {
      const p = sim.player;
      const indoor = getStructureAt(p.x, p.z, 0.2);

      // ── 1ST PERSON: Effortless hover-to-look + zero mouse trap + zero lerp swim! ──
      if (perspective === 'first') {
        // When NOT dragging, gently turn left/right past a comfortable center deadzone
        // and follow cursor height vertically — zero click/drag needed & cursor stays 100% free!
        if (!dragging.current && hoverNorm.current.active) {
          const nx = hoverNorm.current.x;
          const ny = hoverNorm.current.y;
          const dead = 0.22;
          if (Math.abs(nx) > dead) {
            const strength = Math.pow((Math.abs(nx) - dead) / (1 - dead), 1.5);
            cameraYawRef.current -= Math.sign(nx) * strength * 1.9 * dt;
          }
          const wantPitch = THREE.MathUtils.clamp(-ny * 0.58, -0.78, 0.68);
          fpsPitchRef.current = THREE.MathUtils.lerp(fpsPitchRef.current, wantPitch, Math.min(1, dt * 6));
        }

        if (p.speed > 0.25 && !p.sittingBenchId) {
          bobPhaseRef.current += dt * (p.speed > 6 ? 12.5 : 8.6);
        }
        const bobY = p.speed > 0.25 && !p.sittingBenchId ? Math.sin(bobPhaseRef.current) * 0.032 : 0;
        const baseEye = p.sittingBenchId ? 1.12 : 1.56;
        const eyeY = p.y + baseEye + p.hopY * 0.8 + bobY;
        camera.position.set(p.x, eyeY, p.z);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(fpsPitchRef.current, cameraYawRef.current, 0);
        // Keep obsLook synced ahead so switching back to 3rd/2nd never snaps wildly
        obsLook.current.set(
          p.x - Math.sin(cameraYawRef.current) * 3.0,
          eyeY + Math.sin(fpsPitchRef.current) * 3.0,
          p.z - Math.cos(cameraYawRef.current) * 3.0
        );
        return;
      }

      // ── 2ND PERSON: Front-facing companion view (looking back at player + pets trailing) ──
      if (perspective === 'second') {
        const frontD = indoor ? 3.2 : THREE.MathUtils.clamp(distRef.current * 0.6, 3.2, 7.2);
        const frontYaw = p.yaw;
        const height = indoor ? 1.55 : 2.15;
        tmpLook.current.set(p.x, p.y + 1.25 + p.hopY * 0.3, p.z);
        tmpPos.current.set(
          p.x + Math.sin(frontYaw) * frontD,
          p.y + height,
          p.z + Math.cos(frontYaw) * frontD
        );
        const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 0.9;
        if (tmpPos.current.y < floor) tmpPos.current.y = floor;
        camera.position.lerp(tmpPos.current, k);
        obsLook.current.lerp(tmpLook.current, k);
        camera.lookAt(obsLook.current);
        return;
      }

      // ── SPECIAL CINEMATIC BENCH MOMENT: Postcard angle framing player + Zumi + Ken! ──
      if (p.sittingBenchId && !dragging.current) {
        const sitDist = 5.4;
        const sideYaw = p.yaw + 0.62;
        const breathe = Math.sin(sim.elapsedSec * 0.55) * 0.14;
        tmpLook.current.set(p.x, p.y + 1.05, p.z);
        tmpPos.current.set(
          p.x + Math.sin(sideYaw) * sitDist,
          p.y + 2.05 + breathe,
          p.z + Math.cos(sideYaw) * sitDist
        );
        const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 0.9;
        if (tmpPos.current.y < floor) tmpPos.current.y = floor;
        camera.position.lerp(tmpPos.current, Math.min(1, dt * 2.2));
        obsLook.current.lerp(tmpLook.current, Math.min(1, dt * 2.4));
        camera.lookAt(obsLook.current);
        return;
      }

      // ── 3RD PERSON: Trailing / Orbit chase camera (auto-tightens smoothly indoors!) ──
      if (cameraLocked && !dragging.current && p.speed > 0.25) {
        const behindYaw = p.yaw + Math.PI;
        let diff = behindYaw - cameraYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cameraYawRef.current += diff * Math.min(1, dt * 2.6);
      }

      const maxD = indoor ? 4.8 : 16;
      const d = THREE.MathUtils.clamp(distRef.current, indoor ? 3.2 : 4.5, maxD);
      const effectivePitch = indoor
        ? THREE.MathUtils.clamp(pitchRef.current, 0.56, 0.88)
        : cameraLocked
        ? Math.max(pitchRef.current, 0.56)
        : pitchRef.current;
      const heightBoost = indoor ? 1.85 : cameraLocked ? 1.95 : 1.1;
      const cp = Math.cos(effectivePitch);
      tmpLook.current.set(
        p.x + (cameraLocked ? Math.sin(p.yaw) * 1.4 : 0),
        p.y + (indoor ? 1.35 : cameraLocked ? 1.55 : 1.35) + p.hopY * 0.35,
        p.z + (cameraLocked ? Math.cos(p.yaw) * 1.4 : 0)
      );
      tmpPos.current.set(
        p.x + Math.sin(cameraYawRef.current) * cp * d,
        p.y + Math.sin(effectivePitch) * d + heightBoost,
        p.z + Math.cos(cameraYawRef.current) * cp * d
      );
      const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 1.1;
      if (tmpPos.current.y < floor) tmpPos.current.y = floor;
      camera.position.lerp(tmpPos.current, k);
      obsLook.current.lerp(tmpLook.current, k);
      camera.lookAt(obsLook.current);
      return;
    }

    // Mode B: Freely Controlled Observation Camera (camera-relative panning)
    const obs = input.sampleObserve();
    if (obs.panX !== 0 || obs.panZ !== 0) {
      if (focusTarget) onClearFocus();
      const spd = (obs.boost ? 20 : 11) * dt;
      const fwdX = -Math.sin(cameraYawRef.current);
      const fwdZ = -Math.cos(cameraYawRef.current);
      const rightX = Math.cos(cameraYawRef.current);
      const rightZ = -Math.sin(cameraYawRef.current);
      obsLook.current.x += (rightX * obs.panX - fwdX * obs.panZ) * spd;
      obsLook.current.z += (rightZ * obs.panX - fwdZ * obs.panZ) * spd;
      const d = Math.hypot(obsLook.current.x, obsLook.current.z);
      if (d > WORLD_PLAY_RADIUS) {
        obsLook.current.x *= WORLD_PLAY_RADIUS / d;
        obsLook.current.z *= WORLD_PLAY_RADIUS / d;
      }
    }
    if (obs.altDelta !== 0) {
      distRef.current = THREE.MathUtils.clamp(distRef.current + obs.altDelta * 12 * dt, 2.8, 28);
    }

    if (focusTarget) {
      const targetObj =
        focusTarget === 'zumi'
          ? sim.agents.zumi
          : focusTarget === 'ken'
          ? sim.agents.ken
          : sim.player;
      tmpLook.current.set(targetObj.x, targetObj.y + 1.15, targetObj.z);
      obsLook.current.lerp(tmpLook.current, k);
    } else {
      obsLook.current.y = THREE.MathUtils.lerp(
        obsLook.current.y,
        getTerrainHeight(obsLook.current.x, obsLook.current.z) + 1.15,
        k
      );
    }

    const d = distRef.current;
    const cp = Math.cos(pitchRef.current);
    tmpPos.current.set(
      obsLook.current.x + Math.sin(cameraYawRef.current) * cp * d,
      obsLook.current.y + Math.sin(pitchRef.current) * d + 0.5,
      obsLook.current.z + Math.cos(cameraYawRef.current) * cp * d
    );
    const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 1.1;
    if (tmpPos.current.y < floor) tmpPos.current.y = floor;
    camera.position.lerp(tmpPos.current, k);
    camera.lookAt(obsLook.current);
  });

  return null;
}
