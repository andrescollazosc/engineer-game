import { describe, expect, it } from 'vitest';
import { WORLDS } from '../../content';
import { PIECE_ROUND } from '../progress/rules';
import { createMachine, initialState, whereLabel, type MachineState } from './machine';

const harness = WORLDS.find(w => w.id === 'agent')!.explorable[0]!;
const reduce = createMachine(harness);
const run = (s: MachineState, ...events: Parameters<typeof reduce>[1][]) => events.reduce(reduce, s);
const fresh = { found: [] as string[], intro: false };
const asked = (s: MachineState) => s.guide as Extract<MachineState['guide'], { t: 'ask' }>;

describe('máquina del mundo explorable', () => {
  it('la primera vez presenta el mundo y después señala la primera pieza', () => {
    let s = reduce(initialState, { type: 'open', seen: fresh });
    expect(s.guide).toMatchObject({ t: 'say', lines: harness.intro, then: { t: 'intro' } });
    s = run(s, ...harness.intro.map(() => ({ type: 'sayNext' as const })));
    expect(s.guide).toEqual({ t: 'point' });
  });

  it('una pieza apagada que no es la siguiente no se puede abrir', () => {
    const s = reduce(initialState, { type: 'click', piece: 'tools', seen: fresh });
    expect(s.guide).toMatchObject({ t: 'say', lines: ['Eso todavía está apagado. Empieza por lo que brilla.'] });
  });

  it('descubrir una pieza hace tres preguntas del banco y cuenta los aciertos', () => {
    const p = harness.pieces.contexto!;
    let s = reduce(initialState, { type: 'click', piece: 'contexto', seen: fresh });
    s = run(s, ...p.lines.map(() => ({ type: 'sayNext' as const })));
    expect(s.guide).toMatchObject({ t: 'ask', piece: 'contexto', k: 0 });
    const round = asked(s).questions;
    expect(round).toHaveLength(PIECE_ROUND);
    s = run(s,
      { type: 'answer', option: round[0]!.answer }, { type: 'answerContinue', foundAfter: 1 },
      { type: 'answer', option: (round[1]!.answer + 1) % round[1]!.options.length }, { type: 'answerContinue', foundAfter: 1 },
      { type: 'answer', option: round[2]!.answer }, { type: 'answerContinue', foundAfter: 1 });
    expect(s.guide).toMatchObject({ t: 'say', lines: ['Acertaste 2 de 3.'] });
  });

  it('con un banco grande, cada ronda sortea preguntas distintas sin repetir', () => {
    const bank = Array.from({ length: 8 }, (_, i) => ({ question: `P${i}`, options: ['a', 'b'], answer: 0, explanation: 'e' }));
    const big = { ...harness, pieces: { ...harness.pieces, contexto: { ...harness.pieces.contexto!, questions: bank } } };
    const roundWith = (random: () => number) => {
      const r = createMachine(big, random);
      const lines = big.pieces.contexto.lines.map(() => ({ type: 'sayNext' as const }));
      return asked([{ type: 'click' as const, piece: 'contexto', seen: fresh }, ...lines].reduce(r, initialState)).questions.map(q => q.question);
    };
    const first = roundWith(() => 0), second = roundWith(() => 0.99);
    expect(first).toHaveLength(PIECE_ROUND);
    expect(new Set(first).size).toBe(PIECE_ROUND);
    expect(second).not.toEqual(first);
  });

  it('una respuesta no se puede cambiar después de elegirla', () => {
    const p = harness.pieces.contexto!;
    let s = run(initialState, { type: 'click', piece: 'contexto', seen: fresh }, ...p.lines.map(() => ({ type: 'sayNext' as const })));
    const first = asked(s).questions[0]!;
    s = run(s, { type: 'answer', option: first.answer }, { type: 'answer', option: 99 });
    expect(s.guide).toMatchObject({ picked: first.answer, correct: 1 });
  });

  it('el modo mecánico cuenta las averías bien diagnosticadas y termina en explorar', () => {
    const cases = harness.faults.slice(0, 4);
    let s = reduce(initialState, { type: 'startDiag', cases });
    s = run(s, ...harness.diagIntro.map(() => ({ type: 'sayNext' as const })));
    for (const [i, c] of cases.entries()) {
      s = run(s, { type: 'click', piece: i === 0 ? 'fantasma' : c.piece, seen: fresh }, { type: 'diagNext' });
    }
    expect(s.guide).toEqual({ t: 'diagEnd', ok: 3 });
    expect(s.mode).toBe('explore');
  });

  it('la simulación ignora los toques en el dibujo', () => {
    const s = reduce(initialState, { type: 'startSim' });
    expect(reduce(s, { type: 'click', piece: 'tools', seen: fresh })).toBe(s);
  });

  it('la barra superior dice qué pieza toca', () => {
    expect(whereLabel(harness, 'explore', 0)).toBe('Pieza 1 de 7');
    expect(whereLabel(harness, 'explore', 7)).toBe('Las 7 piezas encendidas');
    expect(whereLabel(harness, 'diag', 7)).toBe('Modo mecánico');
  });
});
