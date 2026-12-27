// Typed debug handle for the browser checks (scripts/*-check.mjs). main.ts assigns it to window.__mv.
// The checks read these fields, so removing or renaming one fails the type check.
import type { Lang } from './i18n';
import type { World } from './scene';

export interface MvDebug {
  ready: boolean;
  revealed: boolean;
  /** jump to the chapter with this id (not its index) */
  goTo: (id: number) => void;
  chapters: number[];
  setLang: (l: Lang) => void;
  lang: () => Lang;
  world: World;
}

declare global {
  interface Window {
    __mv: MvDebug;
  }
}
