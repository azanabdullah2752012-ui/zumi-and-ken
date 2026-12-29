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
 * Clean, rock-solid Hybrid Camera supporting:
 * - 3rd Person: Smooth trailing follow camera (drag left or right to orbit gently).
 * - 2nd Person: Stable side-front companion portrait view framing player & nearby pets.
 * - 1st Person: Predictable eye-level FPS look (drag left/right OR Arrow keys — ZERO dizzy auto-spin!).
 * - Observe Mode (Tab): Free roaming camera.
 * - Postcard Bench Moment: Breathing cinematic angle framing you, Zumi, and Ken together.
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
  const pitchRef = useRef(0.36);
  const fpsPitchRef = useRef(0.0);
  const distRef = useRef(9.0);
  const bobPhaseRef = useRef(0);
  const obsLook = useRef(new THREE.Vector3(0, 1.2, 2));
  const tmpPos = useRef(new THREE.Vector3());
  const tmpLook = useRef(new THREE.Vector3());
  const dragging = useRef(false);
  const lastPtr = useRef({ x: 0, y: 0 });
  const turnKeys = useRef({ left: false, right: false });
  const lastPerspRef = useRef<CameraPerspective>(perspective);

  useEffect(() => {
    if (lastPerspRef.current !== perspective) {
      if (perspective === 'first') {
        cameraYawRef.current = sim.player.yaw + Math.PI;
        fpsPitchRef.current = 0.0;
      } else if (perspective === 'second') {
        pitchRef.current = 0.24;
      } else {
        pitchRef.current = 0.36;
      }
      lastPerspRef.current = perspective;
    }
  }, [perspective, cameraYawRef, sim]);

  useEffect(() => {
    const el = gl.domElement;
    const onDown = (e: PointerEvent) => {
      if (e.button === 0 || e.button === 2 || e.button === 1) {
        dragging.current = true;
        input.dragActive = true;
        lastPtr.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastPtr.current.x;
      const dy = e.clientY - lastPtr.current.y;
      lastPtr.current = { x: e.clientX, y: e.clientY };

      if (perspective === 'first' && mode === 'follow') {
        cameraYawRef.current -= dx * 0.0052;
        fpsPitchRef.current = THREE.MathUtils.clamp(fpsPitchRef.current - dy * 0.0044, -0.88, 0.78);
        return;
      }
      cameraYawRef.current -= dx * 0.0055;
      const minP = mode === 'follow' ? 0.12 : -0.22;
      const maxP = mode === 'follow' ? 1.05 : 1.38;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.0048, minP, maxP);
    };
    const onUp = () => {
      dragging.current = false;
      input.dragActive = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (perspective === 'first' && mode === 'follow') return;
      const maxD = mode === 'follow' ? 15 : 28;
      const minD = mode === 'follow' ? 3.8 : 2.8;
      distRef.current = THREE.MathUtils.clamp(distRef.current + e.deltaY * 0.009, minD, maxD);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') turnKeys.current.left = true;
      if (e.key === 'ArrowRight') turnKeys.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') turnKeys.current.left = false;
      if (e.key === 'ArrowRight') turnKeys.current.right = false;
    };
    const onContext = (e: MouseEvent) => e.preventDefault();

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    el.addEventListener('contextmenu', onContext);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      el.removeEventListener('contextmenu', onContext);
    };
  }, [gl, input, mode, perspective, cameraYawRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.pow(0.012, dt);

    if (mode === 'follow') {
      const p = sim.player;
      const indoor = getStructureAt(p.x, p.z, 0.2);

      // Optional clean keyboard camera turn (no mouse required!)
      if (turnKeys.current.left) cameraYawRef.current += 2.0 * dt;
      if (turnKeys.current.right) cameraYawRef.current -= 2.0 * dt;

      // ── POSTCARD BENCH MOMENT ──
      if (p.sittingBenchId && !dragging.current) {
        const sitDist = 5.2;
        const sideYaw = p.yaw + 0.62;
        const breathe = Math.sin(sim.elapsedSec * 0.55) * 0.12;
        tmpLook.current.set(p.x, p.y + 1.0, p.z);
        tmpPos.current.set(
          p.x + Math.sin(sideYaw) * sitDist,
          p.y + 2.0 + breathe,
          p.z + Math.cos(sideYaw) * sitDist
        );
        const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 0.85;
        if (tmpPos.current.y < floor) tmpPos.current.y = floor;
        camera.position.lerp(tmpPos.current, Math.min(1, dt * 2.5));
        obsLook.current.lerp(tmpLook.current, Math.min(1, dt * 2.8));
        camera.lookAt(obsLook.current);
        return;
      }

      // ── 1ST PERSON: Crisp predictable eye-level view (drag OR arrow keys, zero drift!) ──
      if (perspective === 'first') {
        if (p.speed > 0.25 && !p.sittingBenchId) {
          bobPhaseRef.current += dt * (p.speed > 6 ? 12.0 : 8.2);
        }
        const bobY = p.speed > 0.25 && !p.sittingBenchId ? Math.sin(bobPhaseRef.current) * 0.025 : 0;
        const baseEye = p.ridingKen ? 1.52 : p.sittingBenchId ? 1.12 : 1.5;
        const eyeY = p.y + baseEye + bobY;
        camera.position.set(p.x, eyeY, p.z);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(fpsPitchRef.current, cameraYawRef.current, 0);
        obsLook.current.set(
          p.x - Math.sin(cameraYawRef.current) * 3.0,
          eyeY + Math.sin(fpsPitchRef.current) * 3.0,
          p.z - Math.cos(cameraYawRef.current) * 3.0
        );
        return;
      }

      // ── 2ND PERSON: Balanced side-front companion portrait view ──
      if (perspective === 'second') {
        const d = indoor ? 3.5 : THREE.MathUtils.clamp(distRef.current * 0.58, 4.2, 6.8);
        const angle = dragging.current ? cameraYawRef.current : p.yaw + 0.56;
        const height = indoor ? 1.65 : 2.1;
        tmpLook.current.set(p.x, p.y + 1.18, p.z);
        tmpPos.current.set(
          p.x + Math.sin(angle) * d,
          p.y + height,
          p.z + Math.cos(angle) * d
        );
        const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 0.9;
        if (tmpPos.current.y < floor) tmpPos.current.y = floor;
        camera.position.lerp(tmpPos.current, k * 0.7);
        obsLook.current.lerp(tmpLook.current, k * 0.85);
        camera.lookAt(obsLook.current);
        return;
      }

      // ── 3RD PERSON: Smooth, dependable trailing follow camera ──
      if (cameraLocked && !dragging.current && p.speed > 0.25) {
        const behindYaw = p.yaw + Math.PI;
        let diff = behindYaw - cameraYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cameraYawRef.current += diff * Math.min(1, dt * 3.0);
      }

      const maxD = indoor ? 4.8 : 15;
      const d = THREE.MathUtils.clamp(distRef.current, indoor ? 3.4 : 4.2, maxD);
      const effectivePitch = indoor
        ? THREE.MathUtils.clamp(pitchRef.current, 0.56, 0.85)
        : cameraLocked
        ? Math.max(pitchRef.current, 0.44)
        : pitchRef.current;
      const heightBoost = indoor ? 1.75 : p.ridingKen ? 1.45 : 1.05;
      const cp = Math.cos(effectivePitch);
      tmpLook.current.set(
        p.x + (cameraLocked ? Math.sin(p.yaw) * 1.1 : 0),
        p.y + (indoor ? 1.25 : 1.2),
        p.z + (cameraLocked ? Math.cos(p.yaw) * 1.1 : 0)
      );
      tmpPos.current.set(
        p.x + Math.sin(cameraYawRef.current) * cp * d,
        p.y + Math.sin(effectivePitch) * d + heightBoost,
        p.z + Math.cos(cameraYawRef.current) * cp * d
      );
      const floor = getTerrainHeight(tmpPos.current.x, tmpPos.current.z) + 1.05;
      if (tmpPos.current.y < floor) tmpPos.current.y = floor;
      camera.position.lerp(tmpPos.current, k);
      obsLook.current.lerp(tmpLook.current, k);
      camera.lookAt(obsLook.current);
      return;
    }

    // Mode B: Freely Controlled Observation Camera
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
