# Map-only mode, trains and theme

Controls hide the panels, toggle illustrative LRT trains, and switch theme.

## Sub-features

- `map-only` hides both panels.
- `trains-toggle` toggles trains.
- `theme-toggle` switches dark/light.
- `panel-tabs` collapse the side panels.

## How to get to it (user POV)

- Click `Map only (M)` or press `M`.
- Click the trains icon.
- Click `Dark / light`.
- Click the panel tabs.

## Driving it with verify-browser

Preconditions:

- The instance passed `doctor.sh`, and `verify-browser.mjs start` has run.

- **Map only.** `node $B goto "$URL/"`, wait 6 s, `node $B click '#btn-maponly'`. `#btn-maponly` has `aria-pressed=true` and panels hide.
- **Trains.** `node $B click '#btn-trains'`. `aria-pressed` flips.
- **Theme.** `node $B click '#btn-theme'`.
- **Proof.** `node $B aria` and screenshots.

## Gotchas

- On narrow viewports some controls move into `#btn-more`.
