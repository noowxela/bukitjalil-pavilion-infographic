# AGENTS.md: bukitjalil-pavilion-infographic

Instructions for AI coding tools and a quick reference for people. The full guide is [README.md](README.md); the map has its own rules in [map-assets/AGENTS.md](map-assets/AGENTS.md).

## What this repo is

A 3D scrollytelling website about Bukit Jalil Sports City. The map (data, pipeline, Three.js model) is the `map-assets/` git submodule, imported as `@map-assets`. This repo owns the page: chapters, panels, i18n, camera, theme and the checks in `scripts/`. Both repos are public; pushing needs write access to each, otherwise pull requests come from a fork.

## Setup

`npm ci && npm run doctor`. Fix every ✗ with the command it prints and rerun until it prints "setup OK", then `npm run build`. For a first-time contributor, follow README "Quick start with an AI agent" and "Set up".

Don't commit, push, open pull requests or change global git settings without asking.

## Rules

- **Map changes go to map-assets, not here.** Don't edit `map-assets/` as part of a website change. Change it in the map-assets repo, get it released, then move the submodule pointer here.
- **The `map-assets` pointer must name a commit on spacingouty09/map-assets.** `npm run doctor -- --ci` fails otherwise, and fails on `map-assets/node_modules` (never run `npm install` inside `map-assets/`).
- **All UI text goes through `src/i18n/`** (en, zh, ms). Checked by `npm run i18n:check`.
- **Numbers shown in the UI** come from `@map-assets` data or a cited source, and are formatted with `fmt` from `src/format.ts`. No invented footprints or geometry; a curated pin needs a cited lat/lon and publisher.
- **Keep the debug handle stable.** The browser checks read `window.__mv` (`goTo`, `chapters`, `setLang`, `revealed`) and `window.__mv.world` (`trains`, `turnSign`, `isFlying`, `turntableActive`, `currentView`). It is typed as `MvDebug` in `src/debug.ts`, so `tsc` catches a removed field.

## Before you finish a change

```bash
npm run doctor && npm run build && npm run docs:check && npm run i18n:check
```

CI runs these on every push and pull request. Then run `npm run checks` (all browser checks, needs a GPU) or the checks that cover what you touched, and prove the page still works with [the verification skill](.cursor/skills/verify-bukitjalil-pavilion-infographic/SKILL.md).

Design background and past decisions: [docs/architecture.md](docs/architecture.md), [docs/sdd/INDEX.md](docs/sdd/INDEX.md).
