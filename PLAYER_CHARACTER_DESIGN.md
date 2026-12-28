# Zumi & Ken — Player Character Redesign Proposal

> **Status:** Concept & Technical Proposal — awaiting explicit approval before modelling or coding.
> **Problem:** The current `PlayerAvatar` in `LivingWorldApp.tsx` is a placeholder white `capsuleGeometry` + sphere head + floating box scarf. It breaks immersion immediately next to the sculpted 3D Zumi and Ken models.

---

## 1. Character Identity: "The Cozy Valley Keeper"

A charming, expressive, **gender-neutral stylised companion** proportioned to feel warm, approachable, and harmonious beside both **Zumi** (small, squat, ~1.0m visual height) and **Ken** (slender, regal, ~1.4m visual height).

- **Target Height:** `~1.72m` (reads clearly as the human/spirit caretaker without towering menacingly over Zumi & Ken).
- **Silhouette:** Warm, rounded storybook traveler — **distinct head/hair, layered cozy tunic/capelet, articulated arms & legs, boots, and a small satchel**. Immediately readable from behind (Third-Person Follow Camera) AND from the front (Observation Camera).

---

## 2. Anatomical & Proportions Breakdown

| Part | Design Detail | Proportions / Silhouette |
| :--- | :--- | :--- |
| **Head** | Soft sculpted rounded head with gentle chin/cheek planes, subtle nose, warm eyes with blink, soft smile. | Slightly stylised (`1:5` head-to-body ratio — cozy, not bobblehead chibi). |
| **Hair** | Layered soft sweeping hair locks (warm chestnut `#5A3E36` or soft slate `#3A3548` — user choice!) with subtle movement bob on walk/jump. | Clearly sculpted silhouette from rear/3/4 view. |
| **Torso** | Tapered sweater/tunic in warm cream (`#F4EBDC`) with a **woven plum-violet shoulder capelet/scarf** (`#6E5496`) that gently echoes Zumi & Ken's palette without stealing their spotlight. | Natural shoulders, chest, waist, and rounded hem. |
| **Arms & Hands** | Proper **shoulder pivot → upper arm → elbow pivot → forearm → rounded mitten/hand**. | Clearly swings opposite legs during walk/run; reaches forward gently during **Pet**, **Call**, and **Inspect**! |
| **Legs & Boots** | Proper **hip pivot → thigh → knee pivot → calf → cuffed ankle boots** in warm leather brown (`#6D4934`). | Grounded planted foot contact; zero sliding capsule feel. |
| **Accessories** | Small **crossbody leather satchel** (with brass buckle) + tiny **wooden lantern/charm** clipped at hip (softly glows at night!). | Reinforces explorer/caretaker role & breaks silhouette symmetry. |

---

## 3. Procedural Animation Plan (Matching `KenLegs.tsx` Quality)

Pure procedural `useFrame` animation mounted on clean joint pivots (`head`, `torso`, `leftArm/elbow`, `rightArm/elbow`, `leftLeg/knee`, `rightLeg/knee`, `capelet`, `satchel`):

| State | Motion |
| :--- | :--- |
| **Idle** | Gentle chest breathing, subtle weight shift, periodic blink, soft scarf sway. |
| **Walk** | Smooth alternating 2-leg stride with knee bend, opposite arm swing, light hip bob (`speed 4.8 m/s`). |
| **Run / Sprint (`Shift`)** | Forward torso lean (`~10°`), pumped bent elbows, brisker stride, trailing capelet flutter (`speed 8.2 m/s`). |
| **Jump / Hop (`Space`)** | Quick anticipation squash, tucked knees airborne, soft landing squash. |
| **Pet / Crouch (`E`)** | Gentle bend-down / knee dip toward Zumi or Ken + outstretched petting hand sweep. |
| **Call / Beckon (`Q`)** | Right arm raises & waves warmly with subtle torso turn toward nearest pet. |
| **Turn / Bank** | Smooth yaw interpolation + gentle lean into turns. |

---

## 4. Technical Structure (New Isolated Module)

```
src/render/player/
├── PlayerCompanion.tsx     # Full articulated procedural companion component
├── playerGeometry.ts       # Clean reusable sculpted torso, hair, boot & satchel geometries
└── playerTypes.ts          # Props: animState (idle|walk|run|jump|pet|call), lookYaw, lanternGlow
```

- **Zero changes to Zumi or Ken.**
- Single-pass memoized geometries & materials with proper `.dispose()` cleanup on unmount.
- Grounded exactly at `y = 0` inside its local pivot so `TerrainHeightfield.getHeight(x, z)` seats boots flush on terrain & interior floors.

---

## 5. Approval Options for User
Before building the companion, please confirm your preference:
1. **Hair & Palette:** **(Recommended)** Warm chestnut hair + cream tunic + soft wisteria capelet & leather boots, **or** silver-lavender hair + twilight navy cloak?
2. **Headwear:** Bare layered hair, **or** a cute rounded traveler beret/hood?
