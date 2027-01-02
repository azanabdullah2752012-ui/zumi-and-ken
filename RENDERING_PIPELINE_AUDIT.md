# ZUMI & KEN — RENDERING PIPELINE AUDIT

**Phase:** Read-Only Diagnostic Audit  
**Date:** 2027-01-02  
**Engine Stack:** React `18.3.1`, `@react-three/fiber` `8.17.10`, `@react-three/drei` `9.120.4`, `three` `0.170.0`, Vite `6.0.5`

---

## 1. Renderer Configuration (`LivingWorldApp.tsx:829-841`)

```tsx
<Canvas
  shadows="soft"
  dpr={[1, isMobileDevice ? 1.0 : 1.35]}
  camera={{ position: [0, 7.5, 18], fov: 44, near: 0.1, far: 360 }}
  gl={{
    antialias: true,
    preserveDrawingBuffer: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 0.9,
    outputColorSpace: THREE.SRGBColorSpace,
  }}
>
```

### Findings

| Setting | Current Value | Diagnosis | Severity |
|---|---|---|---|
| **Device Pixel Ratio (`dpr`)** | `[1, 1.35]` desktop | **Capped far below native Retina resolution** (`2.0` on MacBook Air M4!). Softens/blurs every detail by ~33% per axis. | **High** |
| **Antialiasing (`antialias: true`)** | Enabled on WebGLRenderer, **completely bypassed by `EffectComposer`** | When Bloom (`Glow`) is ON (the **default on desktop**), `EffectComposer(gl)` creates an offscreen render target **with zero MSAA (`samples: 0`)**. Result: harsh 1990s stair-stepping on every edge in [`final_step_10.png`](file:///Users/azanabdullah/.gemini/antigravity/brain/52f6a206-fab7-40dd-8265-67ac7fa3406a/browser_evidence/33adf6d2-b45b-4efc-9308-61fee8e5ed92/final_step_10.png). | **Critical** |
| **Tone Mapping & Exposure** | `ACESFilmicToneMapping`, `exposure = 0.9` | **Under-exposed** for a sunlit magical/pastel storybook world. ACES naturally compresses bright greens/blues slightly toward muted grey-amber; at `0.9` exposure, bright sunlit areas lose sparkle and shadows crush muddy dark. | **High** |
| **Color Space** | `THREE.SRGBColorSpace` | Correct for Three.js r155+, **but** `WorldClock.ts` feeds raw RGB floats into `setRGB(..., THREE.SRGBColorSpace)`, which is fine, while `pbrTextures.ts` only uses 4-bit-ish canvas patterns without linear normal/roughness calibration. | **Medium** |
| **`preserveDrawingBuffer: true`** | Always enabled | Needed only for `canvas.toDataURL()` photo mode; causes minor swap-chain overhead on Apple Silicon Tile-Based Deferred Rendering (TBDR) GPUs. Should be avoided or replaced by an explicit one-shot render on capture. | **Low** |
| **Near / Far Clip** | `near: 0.1, far: 360` | Acceptable depth precision (`3600:1`), though `near: 0.25` gives slightly cleaner shadow/depth margins for distant terrain without clipping closeups. | **Low** |

---

## 2. Post-Processing Pipeline (`SelectiveBloomRig.tsx:19-56`)

```tsx
const ec = new EffectComposer(gl);
ec.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
ec.setSize(size.width, size.height);
ec.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(
  new THREE.Vector2(Math.floor(size.width / 2), Math.floor(size.height / 2)),
  0.16,
  0.38,
  1.08
);
ec.addPass(bloom);
ec.addPass(new OutputPass());
```

### Root-Cause Bugs (CRITICAL)

1. **No `HalfFloatType` RenderTarget (HDR Clamping Bug):**
   - `new EffectComposer(gl)` defaults to `THREE.UnsignedByteType` (8-bit LDR `[0, 1]`).
   - Any HDR emissive value above `1.0` (lanterns at `1.45`, crystal beacon at `1.5`, fire) is **hard-clamped to `1.0` before `UnrealBloomPass` ever sees it**.
   - Because `UnrealBloomPass` has `threshold = 1.08`, **almost nothing can ever legally exceed `1.08` and bloom!**
2. **Zero MSAA (`samples: 0`) + Double Pixel-Ratio Mismatch:**
   - Default `EffectComposer` render target has no multisampling (`samples: 0`).
   - Even worse, `Canvas` uses `dpr={[1, 1.35]}` while `SelectiveBloomRig` overrides `ec.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25))` — **rendering at 1.25x instead of 2.0x Retina with ZERO antialiasing**, making thin edges shimmer and stair-step violently.
3. **Missing Modern Post-Processing Stack:**
   - No **Ambient Occlusion** (SSAO / N8AO / baked vertex AO).
   - No **Color Grading / Lift-Gamma-Gain / Vibrance**.
   - No **SMAA / FXAA / MSAA 4x**.
   - No **Contact Shadows** (only 20 blurry radial circles in `GroundContactShadows.tsx`, leaving most props, grass, and rocks floating visually).
   - No **Vignette or soft atmospheric depth grading**.

> **Recommendation:** Replace raw `EffectComposer` with either a properly configured `WebGLRenderTarget` (`type: THREE.HalfFloatType`, `samples: 4` on WebGL2) **OR** `@react-three/postprocessing` with `<EffectComposer multisampling={4} frameBufferType={THREE.HalfFloatType}>` (tiny, clean, native M4 WebGL2 speed).

---

## 3. Shadow Mapping (`LivingValley.tsx:557-571`)

```tsx
<directionalLight
  ref={sunRef}
  position={[18, 20, 14]}
  intensity={2.65}
  color="#FFF0CC"
  castShadow
  shadow-mapSize-width={isMobile ? 1024 : 1536}
  shadow-mapSize-height={isMobile ? 1024 : 1536}
  shadow-camera-near={2}
  shadow-camera-far={90}
  shadow-camera-left={-34}
  shadow-camera-right={34}
  shadow-camera-top={34}
  shadow-camera-bottom={-34}
  shadow-bias={-0.0003}
  shadow-normalBias={0.03}
/>
```

### Diagnosis

1. **Visible Shadow Acne / Striping:** Confirmed in [`final_step_10.png`](file:///Users/azanabdullah/.gemini/antigravity/brain/52f6a206-fab7-40dd-8265-67ac7fa3406a/browser_evidence/33adf6d2-b45b-4efc-9308-61fee8e5ed92/final_step_10.png) — diagonal parallel light/dark bands streak across the meadow floor around the player.
2. **Low Resolution for World Coverage:** A `1536×1536` map covering `68m × 68m` = `4.4 cm/texel`. On angled low-angle Golden Hour sun rays, that produces blocky stair-stepped shadow edges.
3. **Static Frustum Centered at World Origin `(0, 0, 0)`:** When the player walks to outer zones (`Cloudberry Hill (60,26)`, `Starlight Ridge (0,-68)`, `Moonlight Falls (-58,-14)`, `Blossom Grove (10,62)`), **they literally walk completely outside the shadow map frustum** (`[-34, +34]`) — all dynamic shadows vanish!
4. **No Cascaded Shadows or Player-Following Shadow Frustum:** Snapping a tighter `[-24, +24]` `2048×2048` shadow frustum (texel-snapped to prevent swimming) to follow the player gives **2.2× sharper shadows** everywhere on the map with minimal GPU cost on M4.

---

## 4. Environment Map / IBL (`SceneEnvironmentRig.tsx:16-51`)

- Uses `PMREMGenerator` + `RoomEnvironment` (`sigma = 0.04`).
- **Conceptual mismatch:** `RoomEnvironment` is an **indoor photography studio softbox**, with neutral white/grey rectangular walls — NOT an outdoor sky dome!
- **Low dynamic intensity:** Modulates `scene.environmentIntensity` down to `0.28` (Golden Hour) and `0.30` (Day), starving glossy/organic materials and Zumi/Ken's eyes of crisp outdoor sky-to-grass bounce light.
- **Root-cause effect:** Shadows look muddy/dead instead of softly filled with cool cerulean sky light contrasting warm sunlight.

---

## 5. Lighting Rig & Atmospheric Fog

- **Lighting Sources:**
  - 1 `hemisphereLight` (intensity clamped by `L.hemiIntensity * 0.56` in `LivingValley.tsx:419` — too dark in shadow faces!).
  - 1 shadow-casting `directionalLight` (sun).
  - 1 non-shadow `directionalLight` (moon at night).
  - 4 interior/player `pointLight`s (`homeLightRef`, `cottageLightRef`, `lookoutLightRef`, `lanternLightRef`), plus 1 campfire and 1 crystal arch `pointLight` — reasonable count, zero performance issue on M4.
- **Missing Key Elements:**
  - **No warm/cool separation** in shadows (hemisphere intensity suppressed too low).
  - **No rim / backlight separation** for characters against dark foliage.
  - **Fog starts way too late (`near: 56, far: 230`)** — practically invisible inside the active playable area (`radius ~88m`). Should use `FogExp2` or closer linear fog starting around `32–40m` and transitioning smoothly to match the horizon of `SkyDomeShader`.

---

## 6. Texture Filtering & GPU Efficiency (`pbrTextures.ts`)

- `anisotropy = 4` (good baseline; M4 easily handles `8`).
- `wrapS/wrapT = RepeatWrapping` with **no world-space triplanar or detail-normal blending**, causing obvious tiling and stretched blobs across the terrain.
- `StylizedGrassField.tsx` sets `frustumCulled={false}` and draws only `1,350` blades in 1 draw call — trivially cheap, leaving huge headroom on M4 (easily `12,000–25,000` curved instanced blades in 2–3 LOD rings!).
- `GlbProps.tsx` clones the entire `scene` graph per prop instance instead of using `InstancedMesh` for repeated trees/bushes/rocks, creating unnecessary draw calls.

---

## Summary of Critical Rendering Root Causes

| Priority | Root Cause | Fix Category |
|---|---|---|
| **P0** | `EffectComposer` disables MSAA + uses 8-bit LDR clamping HDR bloom | Pipeline (`HalfFloatType`, `samples: 4`) |
| **P0** | `dpr` capped at `1.35` instead of `2.0` on Retina M4 | Renderer config |
| **P0** | Shadow acne/banding + static origin-locked `68m` shadow frustum | Player-following texel-snapped `2048²` shadow map |
| **P1** | `RoomEnvironment` indoor IBL at `0.28–0.30` intensity | Sky-matched procedural outdoor PMREM IBL |
| **P1** | Fog `56→230` too far to create aerial perspective | Distance-matched `FogExp2` / closer aerial haze |
| **P1** | `ACESFilmic` at `0.9` under-exposes pastel daylight world | Exposure `1.05–1.15` + tuned grading (`AgX` or `ACESFilmic`) |
