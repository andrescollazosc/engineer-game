// Extrae el contenido del juego de un solo archivo (legacy/index.html) a JSON por mundo.
// Uso: node scripts/extract-legacy.mjs [ids de mundos a incluir completos...]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../legacy/index.html', import.meta.url), 'utf8');
const between = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`No encontré el bloque ${from}`);
  return html.slice(a, b);
};
const code = [
  between('const LESSONS = [', '/* ---------- state'),
  between('const XW = {', 'function art(k, c){'),
].join('\n');
const data = vm.runInNewContext(`${code}\n({ W, XW, XQ })`);

const full = new Set(process.argv.slice(2));
const outDir = new URL('../src/content/worlds/', import.meta.url);
mkdirSync(outDir, { recursive: true });

// Las tarjetas solo usan <b>; en JSON van como **negrita** para que se puedan escribir sin HTML.
const toMarkdown = card => {
  const md = card.replace(/<b>(.*?)<\/b>/g, '**$1**');
  if (/[<>&]/.test(md)) throw new Error(`Tarjeta con HTML no soportado: ${md}`);
  return md;
};

const single = c => ({ question: c.q, options: c.o, answer: c.a, explanation: c.e });
const challenge = c => {
  switch (c.t) {
    case 'mc': case 'bug': return { type: c.t, ...single(c) };
    case 'multi': return { type: 'multi', question: c.q, options: c.o, answers: c.a, explanation: c.e };
    case 'order': return { type: 'order', question: c.q, options: c.o, explanation: c.e };
    case 'match': return { type: 'match', question: c.q, categories: c.cats, items: c.items, explanation: c.e };
    default: throw new Error(`Tipo de reto desconocido: ${c.t}`);
  }
};

const explorableFor = host => Object.entries(data.XW).filter(([, x]) => x.host === host).map(([id, x]) => ({
  id,
  title: x.title, bg: x.bg, card: x.card,
  view: x.view, center: x.ctr, centerName: x.centerName,
  words: { unit: x.unit, the: x.los, on: x.on, one: x.one, mode: x.diagName, faults: x.diagWord },
  intro: x.intro, finale: x.finale, simEnd: x.simEnd, diagIntro: x.diagIntro,
  order: x.order,
  pieces: Object.fromEntries(x.order.map(pid => {
    const p = x.P[pid];
    const extra = (data.XQ[id] && data.XQ[id][pid]) || [];
    return [pid, {
      name: p.n, kind: p.kind, color: p.col,
      ...(p.art ? { art: p.art } : {}),
      ...(p.land ? { land: p.land, port: p.port } : {}),
      ...(p.lab ? { labelY: p.lab } : {}),
      lines: p.m,
      questions: [p.q, ...extra].map(single),
    }];
  })),
  sim: x.sim.map(([piece, text]) => ({ piece, text })),
  faults: x.diag.map(([text, piece]) => ({ text, piece })),
}));

for (const w of data.W) {
  const migrated = full.has(w.id);
  const world = {
    id: w.id, name: w.n, short: w.sh, color: w.c, icon: w.ic,
    skills: w.sk,
    upcoming: w.soon || [],
    placement: w.pl.map(q => ({ type: 'mc', ...single(q) })),
    lessons: migrated && w.lessons ? w.lessons.map(l => ({ id: l.id, title: l.t, cards: l.cards.map(toMarkdown), challenges: l.ch.map(challenge) })) : [],
    mission: migrated && w.boss ? { title: w.boss.title, prompt: w.boss.q, placeholder: w.boss.ph, criteria: w.boss.crit } : null,
    explorable: migrated ? explorableFor(w.id) : [],
  };
  writeFileSync(new URL(`${w.id}.json`, outDir), JSON.stringify(world, null, 2) + '\n');
  console.log(`${w.id}: ${world.placement.length} de examen, ${world.lessons.length} lecciones, ${world.explorable.length} explorables`);
}
