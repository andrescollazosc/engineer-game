import type { Choice, Explorable } from '../../content';
import { DIAG_ROUND, PIECE_ROUND, piecePasses } from '../progress/rules';
import { draw } from '../../shared/shuffle';

/**
 * Guía del mundo explorable como máquina de estados pura.
 * La vista despacha eventos y guarda el progreso; aquí solo se decide qué dice y muestra la guía.
 */

export type Mode = 'explore' | 'sim' | 'diag';

/** Qué pasa cuando la guía termina de hablar. */
export type Then = { t: 'point' } | { t: 'intro' } | { t: 'ask'; piece: string } | { t: 'diag' };

export type Guide =
  /** `retry`: pieza ya aprobada que se puede volver a intentar para mejorar el puntaje. */
  | { t: 'say'; lines: string[]; i: number; last: string; then: Then; retry?: string }
  /** `questions` es la ronda sorteada del banco de la pieza. */
  | { t: 'ask'; piece: string; questions: Choice[]; k: number; correct: number; picked: number | null }
  /** Resultado de la ronda de una pieza; `passed` dice si alcanzó el 75 %. */
  | { t: 'result'; piece: string; correct: number; total: number; passed: boolean }
  | { t: 'point' }
  | { t: 'sim'; i: number }
  | { t: 'diagCase' }
  | { t: 'diagPicked'; picked: string }
  | { t: 'diagEnd'; ok: number };

export interface Fault {
  text: string;
  piece: string;
}

export interface MachineState {
  mode: Mode;
  /** Pieza resaltada en el dibujo. */
  focus: string | null;
  guide: Guide;
  diag: { cases: Fault[]; i: number; ok: number } | null;
  /** Cada vez que cambia, la vista anima esa pieza. */
  pulse: { piece: string; n: number } | null;
}

export interface Seen {
  found: readonly string[];
  intro: boolean;
}

export type MachineEvent =
  | { type: 'open'; seen: Seen }
  | { type: 'sayNext' }
  | { type: 'sayBack' }
  | { type: 'answer'; option: number }
  | { type: 'answerContinue' }
  /** Cerrar el resultado; `foundAfter` ya incluye la pieza si se acaba de aprobar. */
  | { type: 'resultNext'; foundAfter: number }
  /** Otra ronda de la pieza: `review` vuelve a mostrar la enseñanza antes de preguntar. */
  | { type: 'retry'; piece: string; review: boolean }
  | { type: 'click'; piece: string; seen: Seen }
  | { type: 'startSim' }
  | { type: 'simNext' }
  | { type: 'simBack' }
  | { type: 'startDiag'; cases: Fault[] }
  | { type: 'diagNext' };

export const initialState: MachineState = { mode: 'explore', focus: null, guide: { t: 'point' }, diag: null, pulse: null };

export function nextPiece(x: Explorable, found: readonly string[]): string | undefined {
  return x.order.find(id => !found.includes(id));
}

const say = (lines: string[], then: Then, last = 'Entendido'): Extract<Guide, { t: 'say' }> => ({ t: 'say', lines, i: 0, last, then });
const pulse = (s: MachineState, piece: string) => ({ piece, n: (s.pulse?.n ?? 0) + 1 });
const point = (s: MachineState): MachineState => ({ ...s, mode: 'explore', focus: null, guide: { t: 'point' } });

/** `random` decide qué preguntas del banco salen en cada pieza; los tests pasan uno fijo. */
export function createMachine(x: Explorable, random: () => number = Math.random) {
  const total = x.order.length;

  function resolve(s: MachineState, then: Then): MachineState {
    switch (then.t) {
      case 'point':
      case 'intro':
        return point(s);
      case 'ask':
        return { ...s, guide: { t: 'ask', piece: then.piece, questions: draw(x.pieces[then.piece]!.questions, PIECE_ROUND, random), k: 0, correct: 0, picked: null } };
      case 'diag':
        return { ...s, guide: { t: 'diagCase' }, focus: null };
    }
  }

  return function reduce(s: MachineState, e: MachineEvent): MachineState {
    const g = s.guide;
    switch (e.type) {
      case 'open': {
        const base: MachineState = { ...initialState };
        if (!e.seen.intro && e.seen.found.length === 0) return { ...base, guide: say(x.intro, { t: 'intro' }, 'Empezar') };
        if (e.seen.found.length < total) {
          return { ...base, guide: say([`Bienvenido de vuelta. Llevas ${e.seen.found.length} de ${total} ${x.words.unit} ${x.words.on}.`], { t: 'point' }, 'Seguir') };
        }
        return base;
      }
      case 'sayNext':
        if (g.t !== 'say') return s;
        return g.i < g.lines.length - 1 ? { ...s, guide: { ...g, i: g.i + 1 } } : resolve(s, g.then);
      case 'sayBack':
        return g.t === 'say' && g.i > 0 ? { ...s, guide: { ...g, i: g.i - 1 } } : s;
      case 'answer': {
        if (g.t !== 'ask' || g.picked != null) return s;
        const q = g.questions[g.k]!;
        return { ...s, guide: { ...g, picked: e.option, correct: g.correct + (e.option === q.answer ? 1 : 0) } };
      }
      case 'answerContinue': {
        if (g.t !== 'ask' || g.picked == null) return s;
        if (g.k + 1 < g.questions.length) return { ...s, guide: { ...g, k: g.k + 1, picked: null } };
        const total = g.questions.length;
        return { ...s, pulse: pulse(s, g.piece), guide: { t: 'result', piece: g.piece, correct: g.correct, total, passed: piecePasses(g.correct, total) } };
      }
      case 'resultNext': {
        if (g.t !== 'result') return s;
        if (g.passed && e.foundAfter === total) return { ...s, focus: null, guide: say(x.finale, { t: 'point' }, 'Vamos') };
        return point(s);
      }
      case 'retry': {
        const p = x.pieces[e.piece];
        if (!p) return s;
        const then: Then = { t: 'ask', piece: e.piece };
        return { ...s, focus: e.piece, guide: e.review ? say(p.lines, then, 'Ponme a prueba') : resolve(s, then).guide };
      }
      case 'click': {
        if (s.mode === 'sim') return s;
        if (s.mode === 'diag') {
          if (g.t !== 'diagCase' || !s.diag) return s;
          const good = s.diag.cases[s.diag.i]!.piece;
          return {
            ...s,
            focus: good,
            pulse: pulse(s, good),
            guide: { t: 'diagPicked', picked: e.piece },
            diag: { ...s.diag, ok: s.diag.ok + (e.piece === good ? 1 : 0) },
          };
        }
        const p = x.pieces[e.piece];
        if (!p) return s;
        if (e.seen.found.includes(e.piece)) return { ...s, focus: e.piece, pulse: pulse(s, e.piece), guide: { ...say(p.lines, { t: 'point' }, 'Volver'), retry: e.piece } };
        if (e.piece === nextPiece(x, e.seen.found)) return { ...s, focus: e.piece, pulse: pulse(s, e.piece), guide: say(p.lines, { t: 'ask', piece: e.piece }, 'Ponme a prueba') };
        return { ...s, guide: say(['Eso todavía está apagado. Empieza por lo que brilla.'], { t: 'point' }, 'Ok') };
      }
      case 'startSim': {
        const first = x.sim[0]!;
        return { ...s, mode: 'sim', focus: first.piece, pulse: pulse(s, first.piece), guide: { t: 'sim', i: 0 } };
      }
      case 'simNext':
      case 'simBack': {
        if (g.t !== 'sim') return s;
        const i = g.i + (e.type === 'simNext' ? 1 : -1);
        if (i < 0) return s;
        if (i >= x.sim.length) return { ...s, focus: null, guide: say([x.simEnd], { t: 'point' }, 'Listo') };
        const step = x.sim[i]!;
        return { ...s, focus: step.piece, pulse: pulse(s, step.piece), guide: { t: 'sim', i } };
      }
      case 'startDiag':
        return { ...s, mode: 'diag', focus: null, diag: { cases: e.cases.slice(0, DIAG_ROUND), i: 0, ok: 0 }, guide: say(x.diagIntro, { t: 'diag' }, 'Empezar') };
      case 'diagNext': {
        if (g.t !== 'diagPicked' || !s.diag) return s;
        const i = s.diag.i + 1;
        if (i >= s.diag.cases.length) return { ...s, mode: 'explore', focus: null, guide: { t: 'diagEnd', ok: s.diag.ok }, diag: { ...s.diag, i } };
        return { ...s, focus: null, guide: { t: 'diagCase' }, diag: { ...s.diag, i } };
      }
    }
  };
}

/** Texto de la barra superior: en qué parte del mundo estás. */
export function whereLabel(x: Explorable, mode: Mode, found: number): string {
  if (mode === 'diag') return x.words.mode;
  if (mode === 'sim') return 'Todo junto';
  const total = x.order.length;
  if (found === total) return `${x.words.the} ${total} ${x.words.unit} ${x.words.on}`;
  const noun = x.words.one.replace(/^\S+ /, '');
  return `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${found + 1} de ${total}`;
}
