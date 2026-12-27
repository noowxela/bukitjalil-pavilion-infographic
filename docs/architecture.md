# Architecture

Vite, TypeScript and Three.js. The page is a stage (`src/main.ts`, `src/chapters.ts`) scaled to the window; a narrow viewport uses the real screen size and pulls the camera back. Eleven chapters (00–10): after Landmarks, **02 Sports** flies into the National Sports Complex (see [sdd/INDEX.md](sdd/INDEX.md) for why it sits there and how its pins were chosen).

`src/scene.ts` (`World`) owns the renderer, camera, orbit controls, chapter flights and the turntable. Rendering choices for the large area (log depth, fitted shadows) are explained in [large-area-scaling.md](large-area-scaling.md).

The map is `MapModel` from the `map-assets` submodule (`loadArea('bukit-jalil')`). Planned towers are ghost meshes drawn by this site, not by map-assets. Colours come from CSS variables into a `Palette`.

`window.__mv` is the typed debug handle the browser checks read (`src/debug.ts`).
