# ZUMI & KEN — MODERN ART DIRECTION

**Target Aesthetic:** Sunlit Stylized Sanctuary (Benchmark: *Studio Ghibli*, *Tiny Glade*, *A Short Hike*, *Animal Crossing: New Horizons*, *Zelda: Wind Waker / Breath of the Wild*)  
**Core Mandate:** Every visual choice exists to frame and elevate the approved, locked characters **Zumi** and **Ken**.

---

## 1. Design Philosophy: Calm, Hand-Crafted, Magical

Instead of piling on 272 raw geometric primitives and clashing asset packs, the rebuilt visual direction commits to **one cohesive, luminous, painterly-stylized 3D language**:

- **Soft Rounded Silhouettes (No Harsh Facets, No Primitive Boxes):** Every tree crown, rock, cottage roof, boat hull, and pathway edge has gentle chamfered curves and organic taper.
- **Lush Continuous Surfaces:** The ground never looks like a bald green plastic plane; it reads as a soft, undulating meadow carpeted in dense wind-swept grass tufts, dappled sunlight, and wildflower clusters.
- **Warm Sunlight × Cool Sky Shadows:** Golden key light paired with cool periwinkle/cerulean skylight bounce (`outdoor PMREM IBL` + strong hemisphere fill) so shadows feel airy and magical — **never** muddy black-olive.
- **Breathable Composition & Quiet UI:** Minimal translucent HUD chrome so 92%+ of the viewport belongs to the living valley.

---

## 2. Explicit Palette & Lighting Architecture (60-30-10)

### Daytime / Morning (Primary Signature Mood)
- **60% Dominant Base (Soft Meadow & Atmosphere):**
  - Sunlit meadow grass: `#6FA652` → `#8EC45E` (warm yellow-green tips)
  - Shaded grass / roots: `#356343` (cool emerald, never black)
  - Atmospheric horizon haze: `#DCEEFF` fading smoothly from `35m`
- **30% Secondary Structure (Warm Natural Materials):**
  - Sun-bleached limestone / cobblestone: `#D6CEC0` with soft mossy crevices `#6B8258`
  - Weathered honey cedar / warm walnut timber: `#B38152` / `#6F4B32`
  - Cream lime plaster cottage walls: `#F6EEE2`
  - Terracotta / plum-slate cottage shingles: `#8E616C` / `#5F7D68`
- **10% Magical Accent (Strictly Focused on Focal Points):**
  - Star Shards & warm lantern glow: `#FFE38A` / `#FFB952` (HDR emissive `> 1.5` so selective bloom actually blooms!)
  - Crystal Arch / Starlight Ridge accents: `#C7A6FF` / `#7AE0F5`
  - Zumi & Ken remain the highest-clarity focal subjects via subtle warm/cool rim separation.

### Golden Hour & Night Moods
- **Golden Hour:** Warm honey sun (`#FFD08A`), dusty lavender-blue sky shadows (`#5C75A6`), glowing rim light across grass tips, sparkling warm amber water glint (replacing the current milky grey-beige reflection).
- **Night:** Rich deep indigo sky (`#0F1A3D`), readable moonlight blue-silver fill (`#92B4FF`), warm inviting golden pools around cottages, campfires, lanterns, and floating wish lanterns.

---

## 3. Coherent Modern Material System

Replace the current mix of flat solid hexes + shiny plastic physical materials with **4 strict material archetypes**:

| Material Archetype | Target Surfaces | Roughness | Metalness / Clearcoat | Map Requirements |
|---|---|---|---|---|
| **Painterly Matte** | Plaster walls, thatch/shingles, dirt paths, soft bark, cloth, capes | `0.85–0.96` | `0.0` / none | Tileable 512–1024px stylized albedo + soft normal + AO crease map |
| **Weathered Natural Stone** | Boulders, stepping stones, wishing well, foundation, cliffs | `0.78–0.92` | `0.0` / **ZERO clearcoat** (dry stone!) | World-space noise/moss blend + normal map (fixes "plastic chocolate eggs"!) |
| **Warm Hand-Rubbed Timber** | Pier, footbridge, rowboat, cottage beams, benches | `0.62–0.78` | `0.0` / subtle `0.15` only on varnished boat | 512px directional plank albedo + normal + roughness map |
| **Stylized Living Foliage** | Grass blades, tree canopies, bushes, lotus pads | `0.65–0.80` | Custom shader / subsurface wrap lighting | Vertex normal smoothing (sphericalized foliage normals!), root-to-tip AO gradient, warm backlit translucency |
| **Crystal Clear Water** | Crystal Lake, Moonlight Falls plunge pool | `0.08–0.18` | Fresnel depth-absorption shader | Real shallow-to-deep color ramp (turquoise → sapphire), animated dual-scroll normal ripples, soft white shoreline foam |

---

## 4. Environment & World Quality Benchmarks

- **Trees (Single Cohesive Style):** Retire all 200+ primitive `dodecahedronGeometry` trees AND dark faceted `Willow_1.glb` overlap. Use one unified **fluffy painted-card / sphericalized-normal stylized tree system** (oak, pine, sakura, willow) with subtle vertex wind sway and soft backlit glow.
- **Grass & Wildflowers:** Dense multi-layered instanced grass carpet (`15,000–25,000` curved blades in 2 LOD rings around the player + gentle wind waves), interspersed with cohesive clusters of multi-petal wildflowers (daisies, lavender sprigs, buttercups).
- **Water:** Translucent shoreline revealing warm sandy-pebble bed, crisp animated caustics, smooth gentle waves, zero murky grey washout.
- **Architecture & Hero Props:** Replace boxy huts and the shoebox rowboat with cohesive hand-crafted stylized GLBs (single consistent artist/pack style) featuring curved eaves, shingle silhouettes, framed glowing windows, real clinker rowboat hull, and generous negative space around landmarks.
- **Sky & Atmosphere:** Keep the strong `SkyDomeShader` foundation, replace sphere-blob clouds with soft volumetric-billboard / painted dome clouds, add delicate drifting pollen/sunbeam motes and closer aerial haze (`35m→165m`).
- **HUD Restraint:** Collapse the 12+ top white pills into **3 minimal translucent glass controls** (Zone/Time chip, Journal/Map icon, compact Settings/Photo menu), leaving the screen calm and postcard-ready by default.

---

## 5. Character Preservation Guarantee

Zumi and Ken remain **100% locked**:
- No geometry, anatomy, face, texture, or material modifications.
- Ken V6 skull (`sha256=a04b1a03376404b2ff8b7f54453f1814d8fe2f85f2b1b95699107c948c5e3348`) remains untouched.
- Environment lighting, outdoor IBL, and subtle rim separation are calibrated **around** Zumi and Ken so they look naturally grounded and heroically lit.
