import { describe, expect, it } from 'vitest';
import { LESSON_ROUND, PIECE_ROUND, PLACEMENT_PER_WORLD } from '../features/progress/rules';
import route from './route.json';
import type { Choice } from './schema';
import { parseWorld } from './validate';

/**
 * Cada mundo trae bancos bastante más grandes que una ronda, para que repetir no sea ver lo mismo.
 * Se valida archivo por archivo (sin pasar por index.ts) para poder revisar un mundo con `-t <id>`.
 */
const files = import.meta.glob<{ default: unknown }>('./worlds/*.json', { eager: true });

const BANK = {
  placement: PLACEMENT_PER_WORLD * 4,
  lessons: 6,
  challenges: LESSON_ROUND * 2,
  challengeTypes: 3,
  /** Una ronda de 8 y al repetir, al menos 6 preguntas que no salieron la vez anterior. */
  pieceQuestions: PIECE_ROUND + 6,
  faults: 8,
};

/** La correcta puede ser hasta un 30 % más larga que la distractora más larga, no más. */
const GIVEAWAY = 1.3;

/** Si la mitad de la respuesta está en la enseñanza en tramos de 5 palabras seguidas, está copiada. */
const COPIED = 0.5;
const SPAN = 5;
const words = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]+/g, ' ').trim().split(' ').filter(Boolean);
const ngrams = (w: string[]) => new Set(w.slice(0, Math.max(0, w.length - SPAN + 1)).map((_, i) => w.slice(i, i + SPAN).join(' ')));

describe.each(route.worlds)('banco de %s', id => {
  const world = () => parseWorld(files[`./worlds/${id}.json`]!.default, `${id}.json`);

  it(`examen de nivel con al menos ${BANK.placement} preguntas`, () => {
    expect(world().placement.length).toBeGreaterThanOrEqual(BANK.placement);
  });

  it(`${BANK.lessons} lecciones, cada una con al menos ${BANK.challenges} retos de ${BANK.challengeTypes} tipos`, () => {
    const { lessons } = world();
    expect(lessons).toHaveLength(BANK.lessons);
    for (const l of lessons) {
      expect(l.challenges.length, l.id).toBeGreaterThanOrEqual(BANK.challenges);
      expect(new Set(l.challenges.map(c => c.type)).size, l.id).toBeGreaterThanOrEqual(BANK.challengeTypes);
    }
  });

  it('una misión final', () => {
    expect(world().mission?.criteria.length).toBeGreaterThanOrEqual(4);
  });

  it('la respuesta correcta no se delata por ser mucho más larga que las demás', () => {
    const w = world();
    const singles: [string, Choice][] = [
      ...w.placement.map((q, i): [string, Choice] => [`placement[${i}]`, q]),
      ...w.lessons.flatMap(l => l.challenges.flatMap((c, i): [string, Choice][] => (c.type === 'mc' ? [[`${l.id}[${i}]`, c]] : []))),
      ...w.explorable.flatMap(x => x.order.flatMap(p => x.pieces[p]!.questions.map((q, i): [string, Choice] => [`${x.id}.${p}[${i}]`, q]))),
    ];
    const giveaways = singles.filter(([, q]) => {
      const longestOther = Math.max(...q.options.filter((_, i) => i !== q.answer).map(o => o.length));
      return q.options[q.answer]!.length > longestOther * GIVEAWAY;
    }).map(([where]) => where);
    expect(giveaways).toEqual([]);
  });

  it('la enseñanza no copia la respuesta: se acierta entendiendo, no reconociendo el texto', () => {
    const w = world();
    const asked: [string, string[], Choice][] = [
      ...w.lessons.flatMap(l => l.challenges.flatMap((c, i): [string, string[], Choice][] => (c.type === 'mc' ? [[`${l.id}[${i}]`, l.cards, c]] : []))),
      ...w.explorable.flatMap(x => x.order.flatMap(p => x.pieces[p]!.questions.map((q, i): [string, string[], Choice] => [`${x.id}.${p}[${i}]`, x.pieces[p]!.lines, q]))),
    ];
    const copied = asked.filter(([, teaching, q]) => {
      const taught = ngrams(words(teaching.join(' ')));
      const answer = [...ngrams(words(q.options[q.answer]!))];
      return answer.length > 0 && answer.filter(g => taught.has(g)).length / answer.length >= COPIED;
    }).map(([where]) => where);
    expect(copied).toEqual([]);
  });

  it(`cada pieza explorable con al menos ${BANK.pieceQuestions} preguntas y ${BANK.faults} averías`, () => {
    for (const x of world().explorable) {
      for (const pid of x.order) expect(x.pieces[pid]!.questions.length, `${x.id}.${pid}`).toBeGreaterThanOrEqual(BANK.pieceQuestions);
      expect(x.faults.length, x.id).toBeGreaterThanOrEqual(BANK.faults);
    }
  });
});

describe('ids de lección', () => {
  it('no se repiten entre mundos, porque las estrellas se guardan por id', () => {
    const ids = route.worlds.flatMap(id => parseWorld(files[`./worlds/${id}.json`]!.default, `${id}.json`).lessons.map(l => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
