# 烈火三国 — 战棋垂直切片

**Style prefix:** GBA-era 2D tactical RPG sprites, Han-dynasty ink-wash palette (ochre red, ink black, bamboo jade), two-head-tall 40 px battlefield units, crisp 1 px dark outlines, procedural pixel terrain, bamboo-slip and seal UI; every frame is drawn or synthesized locally (Canvas + WebAudio), with no image, font, audio, or network assets.

## Scope

A four-chapter Three Kingdoms tactics campaign based on the project design document:

1. **序章 · 黄巾讨伐** — eliminate all Yellow Turban units; teaches movement, weapon triangle, terrain and the permanent-death risk.
2. **第一章 · 汜水关** — defeat 华雄; 黄忠 joins.
3. **第二章 · 虎牢关** — survive 8 turns against 吕布; 赵云 and 华佗 join; the gate tile is a deliberate chokepoint.
4. **终章 · 洛阳龙醒** — destroy three 命柱 to break 黄龙's dragon-qi shield, then defeat the boss; 诸葛亮 joins.

Core systems: deterministic grid combat, weapon triangle (sword > axe > lance > sword), bow bonus vs cavalry, strategist triangle (fire > kingway > hex > fire), terrain move/defence/high-ground, counterattacks and speed-based follow-ups, healing, XP and level-ups, morale, adjacency support ranks (with 桃园义结 up to S), permadeath with an optional Rest Mode, one 单挑 (single-combat) challenge per rival commander as a finisher for adjacent non-lord generals at half health or above when the boss is at half health or below, four-chapter progress saved through the host SDK storage with localStorage and same-tab fallbacks, and a three-choice epilogue.

## Runtime architecture

- `logic.js` — deterministic rules module with the required six exports plus helpers, `referenceRoute` and `summarize`; no imports, no `Math.random`, no `Date.now`. The browser imports the same module.
- `client.js` — screen/flow state, input (keyboard, mouse, pointer/touch), HUD, save handling, `window.__omGame` and `runSelfTests`.
- `src/art.js` — procedural terrain, per-hero sprites, procedural unit portraits, cached static layers, highlights, battle effects and title artwork.
- `src/audio.js` — procedural guzheng/flute/drum/bell music scenes and WebAudio sound effects.
- `style.css` — ink-and-parchment responsive shell that works from 390 px to desktop.

## Art and presentation upgrade (A + E)

Study references from the provided `outputs` research library (kept outside the game and never copied into it):

- `LPC_四兵种效果图.png` — two-head-tall proportions, oversized weapons and class colours.
- `TRS素材/other/BerwickSagaBattlefield.jpg` — terrain value separation and tile readability.
- `TRS素材/characters/Arkis.jpg` — bust framing and warm/cool colour blocking.
- `TRS素材/other/Arkis_battle.png` — a large character focal point over a painted backdrop.

Implemented with procedural drawing only: seven distinct hero palettes, headgear, beards and signature weapons; a framed procedural bust portrait in the unit panel; richer flowers, stones, ruts, undergrowth, mist and water glints on the battlefield; extra title ridges, mist, cranes and pine boughs; and lunge, projectile, hit flash, recoil, screen shake, ink-burst death, heal motes and level-up rays.

Performance: the static terrain layer is cached in an offscreen canvas and only animated water is redrawn each frame; unit portraits redraw only when the inspected unit changes. No external art, font or audio files were added.

## Acceptance contract (self-tests)

- Weapon and strategist triangles use the production table.
- Reachable tiles never include impassable water and a legal move marks the unit as moved.
- The 黄龙 forecast is 0 while any 命柱 stands and positive after all pillars fall.
- A healer's heal action restores an adjacent ally and spends that unit's action.
- A weakened 黄龙 can be defeated by a 单挑 finisher with all pillars destroyed.
- `referenceRoute(0)` wins chapter 0 through validated actions.
- An idle player loses through the deterministic timeout.

Simulation must show `reference` winning chapter 0 and `idle` losing within 2500 ticks. Browser playtest verifies the live hooks, self-tests, responsive overflow and gameplay screenshots. Tile art, fonts and audio are procedural.

## Follow-up opportunities

- Add weather (wind, rain, fog) to the 赤壁-style scenarios and let fire tactics spread along the wind.
- Add paired 合击 techniques for sworn-bond heroes and support conversations.
- Add class promotion at level 10 with a small class tree.
