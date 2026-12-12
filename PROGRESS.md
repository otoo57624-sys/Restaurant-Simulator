# LAST ORDER — คืนสุดท้ายยังไม่มาถึง

## Architecture & Phase 1 Completion Log

### Phase 1 Status: Complete (Foundation & Core Scene)

#### Implemented Modules
- **Core Simulation (`src/core/`)**
  - `GameLoop.ts`: Fixed-timestep `60` Hz logic tick decoupled from `requestAnimationFrame` rendering with pause and speed multiplier support.
  - `GameTime.ts`: Night counter (`Night 1`, `Night 2`, ...) and smooth clock (`16:00` Pre-Opening Prep -> `18:00` Night Shift -> `04:00` Closing Time) with interpolated ambient sky, tungsten lamp glow, neon intensity, and dawn coolness.
  - `InputManager.ts`: Unified keyboard (`WASD` / Arrow keys, `E` / `Enter`, `Space`, `Esc`) and virtual touch joystick / context button abstraction.
  - `SceneManager.ts`: Deterministic transitions between `TITLE` and `DINER_SCENE`.
- **16-Bit Pixel Canvas Rendering (`src/rendering/`)**
  - `PixelArtPalette.ts`: Warm Thai midnight street palette (tungsten amber, indigo sky, wet asphalt reflections, magenta/cyan neon).
  - `DinerSceneRenderer.ts`: Pixel-crisp (`imageSmoothingEnabled = false`) shophouse interior & midnight street renderer with tiled kitchen/dining zones, 6 cooking/service stations, 3 wooden dining tables with stools, flickering neon sign (`ร้านตามสั่ง / LAST ORDER`), passing motorbikes & taxis, and interactive station outlines.
  - `CharacterSpriteRenderer.ts`: 4-directional walk cycle, idle breathing, chef headband, apron & tucked towel, and interactive foot ring.
- **Procedural Web Audio (`src/audio/`)**
  - `ProceduralAudioEngine.ts`: Zero-dependency Web Audio synthesizer generating midnight traffic hum, neon sign buzz, chill Thai midnight Lo-fi chords, and crisp UI/footstep/sign SFX with independent Master, Music, and SFX channels and mute toggles.
- **State & Localization (`src/state/`, `src/data/`)**
  - `useGameStore.ts`: Zustand store with `localStorage` persistence for settings, audio mix, and session telemetry without frame-loop re-render lag.
  - `stations.ts`: World dimensions, collision boxes, and interactive station bounds.
  - `i18n.ts`: Complete Thai (`th`) and English (`en`) dictionary enforcing bilateral Thai spacing around numbers and English words, with zero Unicode emojis.
- **UI Overlays (`src/ui/`)**
  - `TitleScreen.tsx`, `DinerHud.tsx`, `SettingsModal.tsx`, `PixelIcons.tsx` (crisp `shape-rendering="crispEdges"` pixel SVG icons).

### Phase 2 Status: Complete (Cooking Gameplay & Wok Hei Smoke Physics)

#### Implemented Modules
- **Ingredients & Starter Menu (`src/data/ingredients.ts`, `src/data/recipes.ts`)**
  - `14` authentic Thai street diner ingredients with baseline freshness (`0`–`100`) and `16`-bit pixel color palettes.
  - `6` starter recipes across Wok Stove (`ผัดกะเพราหมูสับ`, `ข้าวผัดไข่ไก่`, `ข้าวไข่เจียวหมูสับ`), Soup Boiler (`ต้มยำมาม่าหมูกรอบ`), and Drink Counter (`ชาไทยเย็น`, `กาแฟโบราณเย็น`), with spice level, fried egg, and heat sensitivity parameters.
- **Cooking Engine & Volumetric Aroma Physics (`src/systems/CookingSystem.ts`)**
  - `WokSession` (`HEAT_AND_TOSS` with mastery-scaled Golden Wok Hei sweet spot -> `SEASONING_TAP` -> `READY_TO_PLATE`), `BoilerSession` (autonomous background simmering with peak boil target band and overboil check), and `DrinkSession` (`2`-tap pour & ice/milk rhythm).
  - Volumetric `SmokeParticle` physics guiding golden Wok Hei aroma smoke out through the storefront onto the midnight street (`streetAromaAppeal` `0`–`100`), dark burnt smoke on overheat, flame bursts, micro screen-shake, and pixel callouts.
  - `4`-pillar dish quality evaluation (`taste`, `freshness`, `temperature`, `presentation` -> `S`/`A`/`B`/`C` rank), Practice Ticket Board matching bonus, and persisted Dish Mastery Levels `1`–`5` unlocking Secret Variants at Level `3+`.
- **Visuals, Audio & UI (`src/rendering/`, `src/audio/`, `src/ui/`)**
  - `PixelSpriteAtlas.ts`, `CharacterSpriteRenderer.ts`, `DinerSceneRenderer.ts`: Baked `prepTraySprite`, `6` top-down `dishSprites`, carried item rendering in the chef's hands, heat-lamp Serving Pass slots, world-space Soup Boiler progress bar, and volumetric smoke/flame FX.
  - `ProceduralAudioEngine.ts`: Synthesized wok sizzle, metal clank, Wok Hei flame whoosh, burnt hiss, boiling bubbles, drink pour, ice clink, and service bell SFX.
  - `PixelDishArt.tsx`, `PrepDrawerModal.tsx`, `CookingMiniGameOverlay.tsx`, `TicketEvaluationModal.tsx`, `DinerHud.tsx`.

### AAA-Indie Quality Overhaul Status: Complete
- **Authentic `16`-Bit Thai Street-Diner UI (`src/ui/PixelFrame.tsx`, `PrepDrawerModal.tsx`, `TicketEvaluationModal.tsx`, `SettingsModal.tsx`, `DinerHud.tsx`, `TitleScreen.tsx`):**
  - Replaced plain dark boxes with `TeakWoodFrame` (multi-tone teakwood bevels + hammered brass corner rivets), `OrderSlipCard` (cream diner parchment with perforated tear strip, ruled blue ink lines, and red margin), `EnamelHudCard` (enamel & brushed steel HUD containers), `RankStampBadge` (`S` / `A` / `B` / `C` rubber stamps), and `PixelTactileButton` (`3px` bottom pixel lip with press depression).
- **`48x48` Multi-Tone Food & `24x24` Ingredient Sprites (`src/rendering/PixelFoodRenderer.ts`, `src/ui/PixelDishArt.tsx`):**
  - Hand-crafted offscreen `<canvas>` pixel portraits (`imageSmoothingEnabled = false`) for all `6` starter dishes (porcelain cobalt-rim plates, crispy fried egg lace & glossy yolk, aluminum Tom Yum chimney hotpot, layered Thai iced tea & coffee with condensation) and all `14` ingredients.
- **Animated `320x200` `HTML5 Canvas` Cooking Mini-Games (`src/ui/CookingMiniGameCanvas.tsx`, `src/ui/CookingMiniGameOverlay.tsx`, `src/systems/CookingSystem.ts`):**
  - Interactive live-rendered Wok Hei Toss (carbon-steel wok over gas flames, erupting flame column & spark burst, `"WOK HEI! xN"` combo banner, seasoning bottle pour sweep, plating scene), bubbling Tom Yum Hotpot boiler, and `3`-step Drink Counter (`SCOOP_ICE` -> `POUR_BASE` -> `SWIRL_MILK`).
- **Enriched `16`-Bit Diner Environment (`src/rendering/PixelSpriteAtlas.ts`, `src/rendering/DinerSceneRenderer.ts`):**
  - Kitchen floor work wear paths, richer glass display cabinet lighting & silhouettes, `16x16` multi-tone in-world plated dishes, layered wet asphalt puddle neon shimmer, and deeper radial tungsten light pools.

### Phase 3 Status: Complete (Living Customer AI & Full Table Service Loop)

#### Implemented Modules
- **Bangkok Midnight Customer Archetypes (`src/data/customerArchetypes.ts`)**
  - `5` distinct night-owl archetypes (`office_worker`, `uni_student`, `delivery_rider`, `neighborhood_uncle`, `midnight_visitor`) with tailored visual palettes, walk speeds, patience tolerances, tip multipliers, favorite dishes, spice/egg preferences, and bilingual Thai/English reaction dialogue.
- **Live Order Tickets & Table Evaluation (`src/systems/OrderSystem.ts`)**
  - Custom order generation matching archetype weights, live patience tracking, and full `4`-pillar quality + modifier accuracy + wait-time payment, dynamic tip, reputation, and Dish Mastery XP calculation.
- **Autonomous Customer AI & Waypoint Navigation (`src/systems/CustomerSystem.ts`)**
  - Deterministic `60` Hz state machine (`PASSING_SNIFF` -> `WALKING_IN` -> `CHOOSING_SEAT` -> `SEATED_DECIDING` -> `WAITING_ORDER_TAKE` -> `WAITING_FOOD` -> `EATING` -> `PAYING_LEAVING` | `LEAVING_ANGRY`).
  - Sidewalk aroma sniffing driven by `streetAromaAppeal`, pair spawning, collision-free doorway & aisle routing to all `3` dining tables (`4` seats per table), and direct `E` / `Tap` table order-taking and dish serving.
- **16-Bit Customer Sprites & Diegetic Badges (`src/rendering/CustomerSpriteRenderer.ts`, `src/rendering/DinerSceneRenderer.ts`)**
  - Bespoke `24x32` offscreen pixel sprites for all `5` archetypes with `4`-directional walk cycles, seated chopstick/spoon eating animation, impatient leg-tap, hand-raise order pose, and `S`-rank camera flash burst, Y-sorted with stools, tables, placed dishes, and floating cash/reputation callouts.
  - Diegetic `16x16` pixel above-head status indicators (aroma sniff bubble, cream order ticket bubble, color-shifting patience gauge + sweat drop, pixel heart, coin, camera flash, storm cloud) with zero Unicode emojis.
- **Live Order Rail UI, Shift Integration & Service SFX (`src/ui/OrderTicketRail.tsx`, `src/ui/DinerHud.tsx`, `src/ui/TicketEvaluationModal.tsx`, `src/audio/ProceduralAudioEngine.ts`, `src/core/GameTime.ts`, `src/App.tsx`)**
  - Collapsible ivory Thai order-slip strip (`OrderTicketRail`), seamless transition from Prep Practice Board (`16:00`–`18:00`) to Live Night-Shift Orders (`18:00`–`04:00`), non-blocking customer reaction toast banner, and procedural Web Audio door chime, seated murmur, coin clink, and camera shutter SFX.

### AAA Visual, Animated UI & Multi-Layered Audio Overhaul Status: Complete
- **High-DPI Crisp Pixel Rendering & `6`-Tone Shading (`src/rendering/DinerSceneRenderer.ts`, `src/rendering/PixelFoodRenderer.ts`, `src/ui/CookingMiniGameCanvas.tsx`):**
  - Retina/4K `devicePixelRatio` backing buffer scaling across both the main diner world canvas and live `320x200` cooking mini-game canvas while locking `imageSmoothingEnabled = false`.
  - Enriched `6`-tone shading ramps, porcelain double cobalt rings, crispy fried-egg edges, chilled glass condensation droplets, Tom Yum oil sheen, and flickering tungsten/stove light pools.
- **Animated `16`-Bit UI Frames, Title Signboard & Live HUD Feedback (`src/index.css`, `src/ui/PixelFrame.tsx`, `src/ui/PixelIcons.tsx`, `src/ui/TitleScreen.tsx`, `src/ui/SettingsModal.tsx`, `src/ui/PrepDrawerModal.tsx`, `src/ui/TicketEvaluationModal.tsx`, `src/ui/OrderTicketRail.tsx`, `src/ui/DinerHud.tsx`):**
  - Smooth GPU-composited `@keyframes` (`pixel-modal-in`, `pixel-float`, `neon-pulse`, `slip-sway`, `reward-pop`, `wok-ember-rise`, `coin-glint`).
  - Bespoke striped Thai street-diner awning, neon-pulsing floating `LAST ORDER` signboard with rising wok embers, engraved brass modal dividers, steel-clipped swaying urgent order slips (`< 32%` patience) with `HourglassPixelIcon`, and floating animated cash/reputation delta popups.
- **Multi-Layered Procedural Soundscape & Tactile UI SFX (`src/audio/ProceduralAudioEngine.ts`, `src/App.tsx`):**
  - Dynamic shift-evolving Thai midnight Lo-fi Rhodes (`Cmaj9 -> Am9 -> Dm9 -> G13`), walking triangle sub-bassline, vinyl crackle, brushed rush-hour hi-hats (`18:00`–`02:00`), and stereo-panned Doppler traffic whooshes.
  - Micro-varied (`±8%`) cooking/footstep/service SFX, FM metallic wok clank, cascading multi-coin tin clinks, and dedicated UI cues (`playUiWoodTap`, `playUiPaperRustle`, `playUiBrassClick`, `playUiModalClose`).

### Custom Typography & Full Animated UI Rebuild Status: Complete
- **Bespoke Thai & English Indie Game Font System (`index.html`, `src/index.css`, Canvas renderers):**
  - Loaded `Chonburi`, `K2D`, `Prompt`, `Noto Sans Thai`, `Press Start 2P`, and `Pixelify Sans` via Google Fonts with dedicated `.font-display`, `.font-th-display`, `.font-pixel-num`, `.font-body-th` (`line-height: 1.55`), and `.pixel-text-shadow` utilities.
  - Updated HTML5 canvas labels (`DinerSceneRenderer.ts`, `CookingMiniGameCanvas.tsx`) to use `Press Start 2P`, `Pixelify Sans`, and `Prompt`.
- **Upgraded `16`-Bit Pixel Craft & Animated Components (`src/ui/PixelIcons.tsx`, `src/ui/PixelFrame.tsx`, `src/ui/PixelDishArt.tsx`):**
  - Added `SunPixelIcon`, `LanternPixelIcon`, and `TrayPixelIcon`.
  - Upgraded `TeakWoodFrame` with snappy `130ms` exit animation (`closing`), `OrderSlipCard` with `animate-slip-in`, subtle `animate-paper-idle`, and `< 30%` urgent `animate-slip-sway`, and `PixelTactileButton` with hover `shimmer-btn` sweeps, `3px` physical press-down, and crisp `focus-visible` rings.
- **Rebuilt Title Signboard, HUD & Modals (`src/ui/TitleScreen.tsx`, `src/ui/DinerHud.tsx`, `src/ui/OrderTicketRail.tsx`, `src/ui/SettingsModal.tsx`, `src/ui/PrepDrawerModal.tsx`, `src/ui/TicketEvaluationModal.tsx`, `src/ui/CookingMiniGameOverlay.tsx`):**
  - Flanking swaying `LanternPixelIcon`s, flickering neon `LAST ORDER` title, staggered slide-up CTAs, and rising wok embers on `TitleScreen` (`z-20`).
  - Teak & brass `DinerHud` clock plaque (`SunPixelIcon` / `MoonPixelIcon`), animated `Street Aroma` steam wisps (`>= 55%`), carried `32x32` dish preview card, translucent-brass virtual touch joystick, and smooth `130ms` closing animations across modals.

#### Phase 4 Handoff Notes
- Build pre-opening market shopping, daily ingredient restock/freshness economy, and shop equipment/recipe upgrades between shifts.



