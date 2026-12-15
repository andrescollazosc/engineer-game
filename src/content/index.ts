import route from './route.json';
import { parseWorld } from './validate';
import type { World } from './schema';

const files = import.meta.glob<{ default: unknown }>('./worlds/*.json', { eager: true });

function load(): World[] {
  return route.worlds.map(id => {
    const file = `./worlds/${id}.json`;
    const mod = files[file];
    if (!mod) throw new Error(`Falta ${file}, que está en route.json`);
    const world = parseWorld(mod.default, file);
    if (world.id !== id) throw new Error(`${file}: el id es ${world.id}, se esperaba ${id}`);
    return world;
  });
}

export const WORLDS: readonly World[] = load();
export type { World, Lesson, Mission, Challenge, Choice, Explorable, Piece } from './schema';
