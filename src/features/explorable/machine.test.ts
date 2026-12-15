import { describe, expect, it } from 'vitest';
import { WORLDS } from '../../content';
import { createMachine, initialState, whereLabel, type MachineState } from './machine';

const harness = WORLDS.find(w => w.id === 'agent')!.explorable[0]!;
const reduce = createMachine(harness);
const run = (s: MachineState, ...events: Parameters<typeof reduce>[1][]) => events.reduce(reduce, s);
const fresh = { found: [] as string[], intro: false };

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

  it('descubrir una pieza hace sus tres preguntas y cuenta los aciertos', () => {
    const p = harness.pieces.contexto!;
    let s = reduce(initialState, { type: 'click', piece: 'contexto', seen: fresh });
    s = run(s, ...p.lines.map(() => ({ type: 'sayNext' as const })));
    expect(s.guide).toMatchObject({ t: 'ask', piece: 'contexto', k: 0 });
    s = run(s,
      { type: 'answer', option: p.questions[0]!.answer }, { type: 'answerContinue', foundAfter: 1 },
      { type: 'answer', option: (p.questions[1]!.answer + 1) % p.questions[1]!.options.length }, { type: 'answerContinue', foundAfter: 1 },
      { type: 'answer', option: p.questions[2]!.answer }, { type: 'answerContinue', foundAfter: 1 });
    expect(s.guide).toMatchObject({ t: 'say', lines: ['Acertaste 2 de 3.'] });
  });

  it('una respuesta no se puede cambiar después de elegirla', () => {
    const p = harness.pieces.contexto!;
    let s = run(initialState, { type: 'click', piece: 'contexto', seen: fresh }, ...p.lines.map(() => ({ type: 'sayNext' as const })));
    s = run(s, { type: 'answer', option: p.questions[0]!.answer }, { type: 'answer', option: 99 });
    expect(s.guide).toMatchObject({ picked: p.questions[0]!.answer, correct: 1 });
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
