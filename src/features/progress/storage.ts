import type { Progress, Profiles } from './types';

export const PROGRESS_KEY = 'ruta-pe-v1';
export const PROFILES_KEY = 'ruta-pe-profiles';
export const AVATARS = ['🦊', '🐼', '🐙', '🦉', '🐢', '🚀', '🌵', '⚡'] as const;
export const FIRST_PROFILE = 'p0';

export function blankProgress(): Progress {
  return { xp: 0, place: {}, stars: {}, bosses: {}, drafts: {}, sel: 0, days: [], xw: {} };
}

/** El primer perfil usa la clave histórica del juego; los demás, la clave con su id. */
export function progressKey(id: string): string {
  return id === FIRST_PROFILE ? PROGRESS_KEY : `${PROGRESS_KEY}:${id}`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Convierte lo que haya guardado (o importado) en un Progress válido.
 * Incluye las migraciones del juego original: `boss`/`draft` sueltos y `hw` del primer mundo Harness.
 */
export function adoptProgress(raw: unknown): Progress {
  const base = blankProgress();
  if (!isObject(raw) || typeof raw.xp !== 'number') return base;
  const d = structuredClone(raw) as Record<string, unknown>;
  const p: Progress = {
    xp: d.xp as number,
    place: isObject(d.place) ? (d.place as Progress['place']) : {},
    stars: isObject(d.stars) ? (d.stars as Progress['stars']) : {},
    bosses: isObject(d.bosses) ? (d.bosses as Progress['bosses']) : {},
    drafts: isObject(d.drafts) ? (d.drafts as Progress['drafts']) : {},
    sel: typeof d.sel === 'number' ? d.sel : 0,
    days: Array.isArray(d.days) ? (d.days as string[]) : [],
    xw: isObject(d.xw) ? (d.xw as Progress['xw']) : {},
  };
  if (isObject(d.boss) && !p.bosses.eval) p.bosses.eval = d.boss as unknown as Progress['bosses'][string];
  if (typeof d.draft === 'string' && !p.drafts.eval) p.drafts.eval = d.draft;
  if (isObject(d.hw) && !p.xw.harness) p.xw.harness = d.hw as unknown as Progress['xw'][string];
  return p;
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin espacio o en modo privado: el juego sigue en memoria.
  }
}

export function loadProgress(id: string): Progress {
  return adoptProgress(read(progressKey(id)));
}

export function saveProgress(id: string, p: Progress): void {
  write(progressKey(id), p);
}

export function removeProgress(id: string): void {
  try {
    localStorage.removeItem(progressKey(id));
  } catch {
    // Nada que borrar.
  }
}

export function storedXp(id: string): number {
  return loadProgress(id).xp;
}

export interface LoadedProfiles {
  profiles: Profiles;
  /** No había perfiles guardados: es la primera vez en este navegador. */
  firstVisit: boolean;
}

export function loadProfiles(): LoadedProfiles {
  const raw = read(PROFILES_KEY);
  if (isObject(raw) && Array.isArray(raw.list) && raw.list.length > 0) {
    const profiles = raw as unknown as Profiles;
    const cur = profiles.list.some(p => p.id === profiles.cur) ? profiles.cur : profiles.list[0]!.id;
    return { profiles: { ...profiles, cur }, firstVisit: false };
  }
  return { profiles: { cur: FIRST_PROFILE, list: [{ id: FIRST_PROFILE, name: 'Jugador 1', av: AVATARS[0] }] }, firstVisit: true };
}

export function saveProfiles(p: Profiles): void {
  write(PROFILES_KEY, p);
}

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').slice(0, 24);
}
