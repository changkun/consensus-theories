// The map of lazy imports, one per film, that the films hook (src/hooks.ts)
// gives the page script as "virtual:film-registry".
declare module "virtual:film-registry" {
  import type { FilmDef } from "./kit.ts";
  export const FILMS: Record<string, () => Promise<{ default: FilmDef }>>;
}
