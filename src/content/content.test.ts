import { describe, expect, it } from 'vitest';
import { WORLDS } from './index';
import { parseWorld } from './validate';

describe('contenido', () => {
  it('carga los seis mundos en el orden de la ruta', () => {
    expect(WORLDS.map(w => w.id)).toEqual(['disc', 'spec', 'agent', 'eval', 'ship', 'react']);
  });

  it('cada pieza del Mundo Harness trae preguntas para varias rondas', () => {
    const harness = WORLDS.find(w => w.id === 'agent')!.explorable[0]!;
    for (const id of harness.order) expect(harness.pieces[id]!.questions.length).toBeGreaterThanOrEqual(3);
  });

  it('rechaza una respuesta que apunta fuera de las opciones', () => {
    const broken = structuredClone(WORLDS[0]!) as unknown as { placement: { answer: number }[] };
    broken.placement[0]!.answer = 9;
    expect(() => parseWorld(broken, 'roto.json')).toThrow(/placement\[0\].*no existe/);
  });

  it('rechaza un mundo explorable cuyo simulador nombra una pieza que no existe', () => {
    const broken = structuredClone(WORLDS[2]!);
    broken.explorable[0]!.sim[0]!.piece = 'fantasma';
    expect(() => parseWorld(broken, 'roto.json')).toThrow(/fantasma no existe/);
  });
});
