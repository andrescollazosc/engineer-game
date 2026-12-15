import type { World } from '../../content';
import type { Progress } from './types';

export const XP_PER_LEVEL = 150;

export function level(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

/** Fracción del nivel actual ya ganada, de 0 a 1. */
export function levelProgress(xp: number): number {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
}

export const PLACEMENT_XP_PER_HIT = 10;

/** Cuántas preguntas salen en cada ronda; el resto del banco queda para la próxima vez. */
export const PLACEMENT_PER_WORLD = 3;
export const LESSON_ROUND = 4;
export const PIECE_ROUND = 3;

export function lessonStars(misses: number): 1 | 2 | 3 {
  return misses === 0 ? 3 : misses === 1 ? 2 : 1;
}

/** La primera vez da 20 más 10 por estrella; repetir solo paga las estrellas nuevas. */
export function lessonGain(previousStars: number, stars: number): number {
  return previousStars ? Math.max(0, stars - previousStars) * 10 : 20 + stars * 10;
}

export function missionGain(previousScore: number, score: number): number {
  return Math.max(0, Math.round((score - previousScore) * 10));
}

export function pieceGain(correct: number): number {
  return 20 + correct * 10;
}

export const DIAG_ROUND = 4;

export function diagStars(ok: number): 1 | 2 | 3 {
  return ok === 4 ? 3 : ok === 3 ? 2 : 1;
}

/** Solo paga lo que supera la mejor ronda anterior. */
export function diagGain(previous: number | null, ok: number): number {
  return Math.max(0, ok - (previous ?? 0)) * 15;
}

/**
 * Nivel demostrado en un mundo, de 0 a 10, o null si nada se ha medido.
 * Promedio ponderado: examen 1, lecciones 1.5, misión 1, cada modo diagnóstico 1.
 */
export function worldScore(world: World, p: Progress): number | null {
  const parts: [number, number][] = [];
  const placed = p.place[world.id];
  if (placed != null) parts.push([(placed / PLACEMENT_PER_WORLD) * 10, 1]);
  const done = world.lessons.filter(l => p.stars[l.id]);
  if (done.length) parts.push([(done.reduce((a, l) => a + (p.stars[l.id] ?? 0), 0) / (done.length * 3)) * 10, 1.5]);
  const mission = p.bosses[world.id];
  if (world.mission && mission) parts.push([mission.score, 1]);
  for (const x of world.explorable) {
    const diag = p.xw[x.id]?.diag;
    if (diag != null) parts.push([(diag / DIAG_ROUND) * 10, 1]);
  }
  if (!parts.length) return null;
  const weight = parts.reduce((a, [, w]) => a + w, 0);
  return Math.round((parts.reduce((a, [v, w]) => a + v * w, 0) / weight) * 10) / 10;
}

/** Índice de la primera lección sin estrellas, o -1 si están todas. */
export function nextLesson(world: World, p: Progress): number {
  return world.lessons.findIndex(l => !p.stars[l.id]);
}
