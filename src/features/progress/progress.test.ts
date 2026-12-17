import { describe, expect, it } from 'vitest';
import { WORLDS } from '../../content';
import { streak, touchDay } from './days';
import { gameReducer, type GameState } from './gameReducer';
import { lessonGain, pieceBand, pieceMissing, piecePasses, worldScore } from './rules';
import { adoptProgress, blankProgress } from './storage';
import { exportFile, readImport } from './transfer';

const state = (): GameState => ({ profiles: { cur: 'p0', list: [{ id: 'p0', name: 'Sam', av: '🦊' }] }, progress: blankProgress() });
const agent = WORLDS.find(w => w.id === 'agent')!;

describe('reglas de progreso', () => {
  it('repetir una lección solo paga las estrellas nuevas', () => {
    expect(lessonGain(0, 2)).toBe(40);
    expect(lessonGain(2, 3)).toBe(10);
    expect(lessonGain(3, 1)).toBe(0);
  });

  it('una lección peor no baja las estrellas guardadas', () => {
    let s = gameReducer(state(), { type: 'lessonDone', lessonId: 'a1', stars: 3, today: '2026-12-15' });
    s = gameReducer(s, { type: 'lessonDone', lessonId: 'a1', stars: 1, today: '2026-12-15' });
    expect(s.progress.stars.a1).toBe(3);
    expect(s.progress.xp).toBe(50);
  });

  it('una pieza se enciende solo con el 75 %, y guarda el mejor puntaje aunque no pase', () => {
    const score = (correct: number) => ({ type: 'pieceScored' as const, xid: 'harness', piece: 'contexto', correct, total: 8, today: '2026-12-15' });
    let s = gameReducer(state(), score(5));
    expect(s.progress.xw.harness!.found).toEqual([]);
    expect(s.progress.xw.harness!.best).toEqual({ contexto: 5 });
    expect(s.progress.xp).toBe(0);
    s = gameReducer(s, score(6));
    expect(s.progress.xw.harness!.found).toEqual(['contexto']);
    expect(s.progress.xp).toBe(50);
  });

  it('repetir una pieza aprobada solo paga los aciertos nuevos y nunca baja el mejor puntaje', () => {
    const score = (correct: number) => ({ type: 'pieceScored' as const, xid: 'harness', piece: 'contexto', correct, total: 8, today: '2026-12-15' });
    let s = gameReducer(state(), score(6));
    s = gameReducer(s, score(8));
    s = gameReducer(s, score(7));
    expect(s.progress.xw.harness!.found).toEqual(['contexto']);
    expect(s.progress.xw.harness!.best).toEqual({ contexto: 8 });
    expect(s.progress.xp).toBe(60);
  });

  it('las etiquetas siguen los cortes de 20, 75 y 80 %', () => {
    expect([0, 1, 2, 5, 6, 7, 8].map(c => pieceBand(c, 8))).toEqual(['red', 'red', 'orange', 'orange', 'yellow', 'green', 'green']);
    expect([0, 1, 2, 3, 4].map(c => pieceBand(c, 4))).toEqual(['red', 'orange', 'orange', 'yellow', 'green']);
    expect([5, 6].map(c => piecePasses(c, 8))).toEqual([false, true]);
    expect(pieceMissing(4, 8)).toBe(2);
  });

  it('el modo diagnóstico solo paga lo que mejora', () => {
    let s = gameReducer(state(), { type: 'diagDone', xid: 'harness', ok: 2, today: '2026-12-15' });
    s = gameReducer(s, { type: 'diagDone', xid: 'harness', ok: 1, today: '2026-12-15' });
    s = gameReducer(s, { type: 'diagDone', xid: 'harness', ok: 4, today: '2026-12-15' });
    expect(s.progress.xw.harness!.diag).toBe(4);
    expect(s.progress.xp).toBe(60);
  });

  it('el nivel de un mundo pondera examen, lecciones y diagnóstico', () => {
    const p = { ...blankProgress(), place: { agent: 3 }, stars: { a1: 3 }, xw: { harness: { found: [], diag: 2, intro: true } } };
    expect(worldScore(agent, p)).toBe(8.6);
    expect(worldScore(agent, blankProgress())).toBeNull();
  });

  it('la racha cuenta hasta ayer si hoy todavía no juega', () => {
    const now = new Date(2026, 11, 15, 10);
    expect(streak(['2026-12-13', '2026-12-14'], now)).toBe(2);
    expect(streak(touchDay(['2026-12-14'], '2026-12-15'), now)).toBe(2);
    expect(streak(['2026-12-12'], now)).toBe(0);
  });
});

describe('progreso guardado', () => {
  it('migra los campos del juego original', () => {
    const p = adoptProgress({ xp: 40, boss: { score: 7, crit: [], at: 'x' }, hw: { found: ['contexto'], diag: null, intro: true } });
    expect(p.bosses.eval!.score).toBe(7);
    expect(p.xw.harness!.found).toEqual(['contexto']);
  });

  it('exporta e importa el mismo progreso', () => {
    const progress = { ...blankProgress(), xp: 120 };
    const { filename, text } = exportFile({ id: 'p0', name: 'Sam Ruiz', av: '🦊' }, progress, '2026-12-15');
    expect(filename).toBe('ruta-pe-sam-ruiz.json');
    expect(readImport(text)).toEqual({ name: 'Sam Ruiz', progress });
  });

  it('rechaza un archivo que no es de este juego', () => {
    expect(readImport('{"app":"otro","st":{"xp":1}}')).toBeNull();
    expect(readImport('no es json')).toBeNull();
  });
});

describe('draw', () => {
  it('saca hasta n elementos del banco, sin repetir y sin pasarse del banco', async () => {
    const { draw } = await import('../../shared/shuffle');
    const bank = [1, 2, 3, 4, 5, 6, 7, 8];
    const round = draw(bank, 4);
    expect(round).toHaveLength(4);
    expect(new Set(round).size).toBe(4);
    expect(round.every(n => bank.includes(n))).toBe(true);
    expect(draw([1, 2], 4)).toHaveLength(2);
  });
});
