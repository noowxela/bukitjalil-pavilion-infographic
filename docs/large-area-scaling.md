# Scaling the 3D map to larger areas (10–20 km)

Status: **rendering half shipped** (2026-10-13). Depth, ground layers, 1 km building batches, outline density and view-fitted shadows are in `map-assets` and this site's `src/scene.ts`. Streaming the map as separate tile files is still open (item 4).

## Background: the flicker fix in 6ca3a43

Bukit Jalil shows about 5,168 outlined blocks from ~3.9 km (KLEC: 329 from ~1.4 km). Two causes of blinking during the orbit: 1 px building outlines aliasing at ~0.5 px/m (about 82% of blinking pixels in 00), fixed by fading outline opacity with screen density; and z-fighting between ground layers 2–6 cm apart, fixed by scaling near with camera distance. Blinking pixels per orbit frame fell from 3,380 to 608 (desktop 00).

## Why that fix would not hold at 10–20 km

far fixed at 14 km clips the map; near capped at 400 m runs out of depth precision; one mesh and outline per building means tens of thousands of draw calls; the ±760 m shadow box (sized for KLEC) leaves most of the map unshadowed.

## Approach chosen

1. Logarithmic depth so precision holds at any distance (cost: no early-z).
2. Flat layers drawn without writing depth, in a fixed order, so they cannot z-fight.
3. Buildings merged per 1 km tile and material, outlines driven by screen density, with a 0.12 px/m cutoff (0.25 was rejected: a phone on the widest chapter is about 0.23 px/m).
4. Tiles streamed by view: still open. Batches are 1 km squares, but the site downloads one area file.
5. Shadow box fitted to the visible ground; shadows off when far out. Cascaded shadow maps remain a later option.

Items 1, 2, 5 and the merging in item 3 belong in map-assets so every site gets them. They are in the pinned map-assets commit 09d227c on branch area/bukit-jalil, which is not released as a tag yet.

## What shipped

| Plan item | Where | Behaviour |
|---|---|---|
| 1. Depth | `src/scene.ts`, `examples/basic/main.ts` | `logarithmicDepthBuffer: true`. `clipPlanes(halfSizeM)` sets near = 1 m and far = max(14 km, 3× the study-square diagonal). Bukit Jalil is 15.3 km. |
| 2. Flat layers | `map-assets` `model.ts` | Green, roads, water and footways do not write depth. Draw order is ground → green → roads → major roads → water, then footways. The small height offsets stay, so a close view still stacks the same way. |
| 3. Buildings | `map-assets` `model.ts` | One merged mesh (and one outline mesh) per 1 km tile, material and key/context. Shade rays still hit the original blocks. `setScreenDensity` keeps the 35 % outline floor at ≤0.6 px/m and full outlines from 1.3 px/m. Below 0.12 px/m (a ~20 km square framed like this site, not the current chapters) outlines and context blocks turn off. |
| 4. Tiles | not done | Batches are 1 km squares, so off-screen blocks are frustum-culled, but the site still downloads one area file. |
| 5. Shadows | `MapModel.fitShadows` | The shadow box follows the orbit target and stays put while the camera only turns, so the 00 orbit does not redraw the 4096² map. Shadows turn off when that box would be coarser than 2.5 m per texel. The old ±760 m box remains the floor for a 500 m study square (KLEC) until a site calls `fitShadows`. |

Checked in the browser on the running dev server (light theme, chapter 00 and a closer chapter):

- Logarithmic depth on, near 1 m, far 15,274 m. Chapter 00 desktop is 0.55 px/m and outline fade 0.35, same floor as the flicker fix.
- About 70 draw calls and ~120k triangles for the whole model (was one mesh per block, 5,168 of them). A phone-width chapter 03 (0.23 px/m) still shows context blocks.
- Turning the camera through a full circle marks the shadow map dirty once, not every frame. Steady frames on chapter 00 sat around 8 ms (p95 17.5 ms) in that browser.
- Roads stay on the ground, water and green read as separate layers, and building outlines are on at a close chapter (1.7 px/m, fade 1). No WebGL errors.
