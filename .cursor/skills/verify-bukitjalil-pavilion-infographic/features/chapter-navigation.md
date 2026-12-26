# Chapter navigation

The story moves through chapters. Users step with the rail, the arrow buttons, the keyboard, scrolling, or a deep link.

## Sub-features

- `chapter-next` / `chapter-prev` step with the arrow buttons.
- `chapter-rail` jumps from the rail.
- `chapter-deeplink` opens `?chapter=N` directly.
- `chapter-keys` arrow keys step chapters.

## How to get to it (user POV)

- Click `Next chapter` / `Previous chapter`.
- Click a chapter in the rail.
- Open a link with `?chapter=N`.
- Press arrow keys or scroll.

## Driving it with verify-browser

Preconditions:

- The instance passed `doctor.sh`, and `verify-browser.mjs start` has run.

- **Next.** `node $B goto "$URL/"`, wait for the loader to finish (about 6 s), `node $B shot 01-chapter-00.png`, `node $B click '#btn-next'`, wait 3 s, `node $B shot 02-chapter-01.png`. The chapter title and rail highlight change.
- **Deep link.** `node $B goto "$URL/?chapter=2"`. Chapter 02 is shown.
- **Proof.** screenshots, `node $B aria`, `node $B log`.

## Gotchas

- Camera flights are animated; wait for them to finish before the screenshot.
- The loader stays until the map is ready; wait for it to disappear.
- Headless SwiftShader is slower than a GPU.
