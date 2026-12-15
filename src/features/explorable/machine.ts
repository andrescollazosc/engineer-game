import type { Choice, Explorable } from '../../content';
import { DIAG_ROUND, PIECE_ROUND } from '../progress/rules';
import { draw } from '../../shared/shuffle';

/**
 * Guía del mundo explorable como máquina de estados pura.
 * La vista despacha eventos y guarda el progreso; aquí solo se decide qué dice y muestra la guía.
 */

export type Mode = 'explore' | 'sim' | 'diag';

/** Qué pasa cuando la guía termina de hablar. */
export type Then = { t: 'point' } | { t: 'intro' } | { t: 'ask'; piece: string } | { t: 'diag' };

export type Guide =
  | { t: 'say'; lines: string[]; i: number; last: string; then: Then }
  /** `questions` es la ronda sorteada del banco de la pieza. */
  | { t: 'ask'; piece: string; questions: Choice[]; k: number; correct: number; picked: number | null }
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
  /** Después de la última pregunta, `foundAfter` ya incluye la pieza recién encontrada. */
  | { type: 'answerContinue'; foundAfter: number }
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

const say = (lines: string[], then: Then, last = 'Entendido'): Guide => ({ t: 'say', lines, i: 0, last, then });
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
        const { questions } = g;
        if (g.k + 1 < questions.length) return { ...s, guide: { ...g, k: g.k + 1, picked: null } };
        const tally = questions.length > 1 ? [`Acertaste ${g.correct} de ${questions.length}.`] : [];
        const after = { ...s, pulse: pulse(s, g.piece) };
        if (e.foundAfter === total) return { ...after, focus: null, guide: say([...tally, ...x.finale], { t: 'point' }, 'Vamos') };
        if (tally.length) return { ...after, guide: say(tally, { t: 'point' }, 'Seguir') };
        return point(after);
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
        if (e.seen.found.includes(e.piece)) return { ...s, focus: e.piece, pulse: pulse(s, e.piece), guide: say(p.lines, { t: 'point' }, 'Volver') };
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
