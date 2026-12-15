import { worldSchema, type World } from './schema';

/** Valida un mundo y las reglas que el schema solo no puede ver: índices dentro de rango y piezas que existen. */
export function parseWorld(raw: unknown, file: string): World {
  const world = worldSchema.parse(raw);
  const fail = (where: string, why: string): never => {
    throw new Error(`${file}: ${where}: ${why}`);
  };
  const checkAnswer = (where: string, options: string[], answer: number) => {
    if (answer >= options.length) fail(where, `la respuesta ${answer} no existe entre ${options.length} opciones`);
  };

  world.placement.forEach((q, i) => checkAnswer(`placement[${i}]`, q.options, q.answer));
  world.lessons.forEach(lesson => lesson.challenges.forEach((c, i) => {
    const where = `${lesson.id}.challenges[${i}]`;
    if (c.type === 'mc' || c.type === 'bug') checkAnswer(where, c.options, c.answer);
    if (c.type === 'multi') c.answers.forEach(a => checkAnswer(where, c.options, a));
    if (c.type === 'match') c.items.forEach(([, k]) => { if (k >= c.categories.length) fail(where, `categoría ${k} no existe`); });
  }));

  world.explorable.forEach(x => {
    const ids = Object.keys(x.pieces);
    if (ids.length !== x.order.length || !x.order.every(id => ids.includes(id))) fail(x.id, '`order` y `pieces` no coinciden');
    x.order.forEach(id => {
      const p = x.pieces[id]!;
      if (p.kind === 'node' && (!p.art || !p.land || !p.port)) fail(`${x.id}.${id}`, 'una pieza `node` necesita `art`, `land` y `port`');
      p.questions.forEach((q, i) => checkAnswer(`${x.id}.${id}.questions[${i}]`, q.options, q.answer));
    });
    for (const k of ['ring', 'frame'] as const) {
      if (x.order.filter(id => x.pieces[id]!.kind === k).length > 1) fail(x.id, `solo puede haber una pieza \`${k}\``);
    }
    [...x.sim, ...x.faults].forEach(s => { if (!ids.includes(s.piece)) fail(x.id, `la pieza ${s.piece} no existe`); });
  });
  return world;
}
