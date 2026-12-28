# Zumi & Ken — Exploration, Structures & Gameplay Plan

> **Status:** Design Proposal — awaiting explicit approval before implementation.
> **Core Goal:** Turn the valley from *"walking around an empty park"* into a **genuinely explorable, cozy, living world** with real enterable buildings, meaningful companion activities, and emergent Zumi + Ken moments.

---

## 1. Four Real Explorable Structures (Open Doors + Furnished Interiors!)

Every building uses **actual wall segments with open doorway gaps**, **interior floor collision**, **cutaway/pull-in camera handling**, and **interactive furniture** — zero solid empty boxes!

### 1.1 Cozy Home (`[-14, -9]` — Main Sanctuary Cottage)
- **Footprint:** `~7.5m × 6.5m` with covered wooden front porch, glowing doorway lantern, arched oak door (swings smoothly open on approach!).
- **Real Furnished Interior:**
  - **Stone Hearth / Fireplace** (warm crackling firelight + toggleable lighting).
  - **Two Plush Pet Beds** (one lavender star cushion for Zumi, one obsidian crescent mat for Ken — pets actually nap here at night!).
  - **Low Tea Table & Floor Cushions** + ceramic teapot (`[E]` Brew Cozy Tea — invites pets to gather!).
  - **Wooden Bookshelf & Wall Window** looking out onto the Open Meadow.
  - **Cozy Rug** tying the room together.

### 1.2 Woodland Cottage (`[15, -13]` — Mossy Apothecary / Story Nook)
- **Footprint:** `~6.0m × 5.2m` tucked beneath curved mossy oaks across the pond bridge.
- **Real Furnished Interior:**
  - **Herb-Drying Rack & Glowing Jar Shelves** (subtle violet/amber luminescence).
  - **Reading Armchair & Lantern Desk** (`[E]` Read a Valley Story — displays short cozy lore entries about Zumi & Ken!).
  - **Starlight Map Table** marking discovered valley points of interest.
  - **Cozy Rug & Window Box** overlooking the Pond.

### 1.3 Garden Shelter (`[-11, 10]` — Open-Air Timber Pergola & Potting Shed)
- **Footprint:** `~6.2m × 4.6m` open timber roof draped with trailing wisteria & climbing ivy, anchored by a half-walled potting nook.
- **Real Furnished Interior / Interactive Space:**
  - **Potting Bench & Seed Crates** (`[E]` Pick Seeds / Plant).
  - **Watering Can Station** (`[E]` Fill & Water Garden Beds — sprouts visibly grow!).
  - **Hanging Windchime** (sways & chimes softly with `weather.windStrength`!).
  - **Wooden Bench** (sit & watch butterflies / pets sniffing blooms).

### 1.4 Scenic Lookout (`[0, -21]` — Stone Terrace Gazebo)
- **Footprint:** `~6.8m` wide raised octagonal stone terrace reached via curved mossy stone steps.
- **Real Furnished Open Pavilion:**
  - **Arched Stone Pillars & Timber Ring Roof** draped with subtle fairy lanterns.
  - **Brass Telescope** (`[E]` Stargaze / View Valley — glides smoothly into scenic panoramic view & logs discovered constellations at night!).
  - **Curved Stone Bench** (`[E]` Sit Together — calls Zumi & Ken to rest beside you overlooking the valley!).
  - **Glowing Star-Beacon Crystal** at the center.

---

## 2. Meaningful Gameplay Loop (Not Just Walking Around!)

Instead of stressful chores or timers, gameplay revolves around **discovery, care, shared moments, and living-world rewards**:

| Pillar | Activities | Why It Feels Good |
| :--- | :--- | :--- |
| **Companion Care & Trust** | **Pet (`E`)**, **Call (`Q`)**, **Brush/Groom**, **Offer Treats** (Zumi loves Star Milk & berries; Ken loves Void Macarons & fish), **Cozy Tea at Home**. | Builds distinct Zumi & Ken affection; pets react with speech, hops, tail wags, purrs, and seek you out more naturally. |
| **Living Exploration** | Discover all **6 zones** & **4 interiors**, spot **hidden glowing Star Shards** (12 tucked behind rocks, bridges, rafters, & hilltops), unlock lore pages at the Woodland Cottage. | Rewards looking around corners, walking inside buildings, and crossing the bridge at different times of day. |
| **Environmental Activities** | **Water & Grow Garden Beds** (bloom into flowers Zumi sniffs!), **Light Outdoor Lanterns** at dusk, **Sit & Stargaze** via the Lookout Telescope, **Skip/Watch Pond Ripples & Feed Koi**, **Play Fetch** with a tossable ball across the meadow. | The world visibly changes because you spent time in it. |
| **Shared Duo Moments (Zumi + Ken)** | **Picnic Gather** (brew tea / ring meadow bell so both run over), **Tag / Zoomies** (playful figure-8 chase), **Stargazing Sit** (both rest beside you at Lookout), **Rain Shelter** (during Light Rain, both pets autonomously trot into **Cozy Home** or **Garden Shelter**!). | Makes Zumi & Ken feel alive and genuinely bonded to each other *and* you. |

---

## 3. Redesigned Controls & Camera System

### Key Fixes Over Current Milestone 2
1. **Camera-Relative Movement in Follow Camera (Mode A):** `WASD` always moves relative to where the camera is looking (`forward * (-moveZ) + right * moveX`).
2. **Toggleable Camera Lock (`V` or HUD icon):**
   - **Unlocked Follow (default):** Right-drag orbits freely around the player; player moves camera-relative.
   - **Locked Chase Camera:** Smoothly aligns gently behind the player's shoulder as you move (ideal for cozy keyboard strolling!).
3. **Clear Diegetic Interaction Prompts:** Small crisp pill (`[E] Open Door`, `[E] Pet Zumi`, `[E] Water Garden`, `[E] Sit Together`) appears automatically whenever within `2.6m` of an interactive object or pet.

### Complete Non-Conflicting Input Map
| Input | Mode A: Follow Camera | Mode B: Observation Camera |
| :--- | :--- | :--- |
| `WASD` / Arrows | **Camera-relative** Player movement | Horizontal camera pan |
| `Shift` | **Sprint / Jog** (`8.2 m/s` vs `4.8 m/s`) | Pan speed boost |
| `Space` | Player hop | Unused |
| `E` / Left-Click | **Context Interact** (pet, door, bench, garden, tea, telescope) | Select focus target (read-only) |
| `Q` | **Call / Beckon** nearest pet (or hold `Q` to call **both**!) | Disabled |
| `V` | Toggle **Camera Lock** (follow-behind vs free-orbit) | Unused |
| `R` / `F` | Unused | Raise / lower altitude |
| `1` / `2` / `3` | Unused | Focus **Zumi** / **Ken** / **Player** |
| Right-Drag | Orbit camera | Orbit / free look |
| Mouse Wheel | Follow zoom (`4.5m–15m`) | Observation zoom (`2.5m–30m`) |
| `Tab` / `C` | Switch to **Observation Mode** | Return to **Follow Mode** |
| `Esc` | Close open panel/activity | Return to **Follow Mode** |

---

## 4. Reliable Calling System Specification

Fixes every verified bug found in `SimulationEngine.ts`:
1. **Protected Priority:** `'come'` is **never overwritten** by the idle wander timer (only ends on arrival, manual cancel, or a `25s` stuck watchdog).
2. **Live Re-Pathing:** If the player moves `> 1.5m` while a pet is approaching, automatically recompute the A* path every `0.6s`.
3. **Walkable Goal Projection:** Resolve `(player.x + offset, player.z + offset)` to the **nearest walkable `NavGrid` cell** clear of walls/obstacles and the other pet (`MIN_PET_SEP`).
4. **Same-Cell Instant Greeting:** Check direct distance `< 2.4m` **before** checking `a.path.length > 0`, so calling a nearby pet immediately triggers a happy hop, turn, and greeting!
5. **Clear Feedback:** Play a soft whistle chime + show a gentle expanding ground ripple at the player's feet + speech line (`"Coming!"` / `"On my way."`).
6. **Call One vs. Call Both:** Tap `Q` calls nearest pet; **hold `Q` (`0.45s`)** (or click `Call Both`) beckons **both Zumi and Ken**!
