import { useState } from 'react';
import type { World } from '../../../content';
import { Burst } from '../../../shared/Burst/Burst';
import { Modal, Step } from '../../../shared/Modal/Modal';
import { useGame } from '../../progress/GameProvider';
import { PLACEMENT_PER_WORLD, PLACEMENT_XP_PER_HIT } from '../../progress/rules';
import { draw } from '../../../shared/shuffle';
import { Challenge } from '../Challenge/Challenge';

interface Props {
  worlds: readonly World[];
  onClose(next?: string): void;
}

/** Examen de nivel: unas preguntas al azar de cada mundo pedido, y el resultado por mundo. */
export function PlacementExam({ worlds, onClose }: Props) {
  const game = useGame();
  const [questions] = useState(() => worlds.flatMap(w => draw(w.placement, PLACEMENT_PER_WORLD).map(q => ({ q, w }))));
  const [k, setK] = useState(0);
  const [hits, setHits] = useState<Record<string, number>>(() => Object.fromEntries(worlds.map(w => [w.id, 0])));

  const answer = (ok: boolean) => {
    const next = ok ? { ...hits, [questions[k]!.w.id]: (hits[questions[k]!.w.id] ?? 0) + 1 } : hits;
    setHits(next);
    if (k + 1 === questions.length) {
      const xp = Object.values(next).reduce((a, n) => a + n, 0) * PLACEMENT_XP_PER_HIT;
      game.placementDone(next, xp);
    }
    setK(k + 1);
  };

  const weakest = worlds.reduce((a, w) => ((hits[w.id] ?? 0) < (hits[a.id] ?? 0) ? w : a), worlds[0]!);
  const done = k >= questions.length;
  const xp = Object.values(hits).reduce((a, n) => a + n, 0) * PLACEMENT_XP_PER_HIT;

  return (
    <Modal label="Examen de nivel" onClose={() => onClose()}>
      {done ? (
        <div className="result">
          <Burst />
          <div className="kick">Examen de nivel terminado</div>
          <div className="big">+{xp} XP</div>
          <ul className="crit">
            {worlds.map(w => (
              <li key={w.id} className={(hits[w.id] ?? 0) >= 2 ? 'y' : 'n'}>
                <b style={{ color: w.color }}>{w.name}</b>: {hits[w.id]}/{PLACEMENT_PER_WORLD}
              </li>
            ))}
          </ul>
          <p>Tu radar ya se movió.{worlds.length > 1 && <> Siguiente parada sugerida: <b>{weakest.short}</b>, donde más puedes crecer.</>}</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn" autoFocus onClick={() => onClose(worlds.length > 1 ? weakest.id : undefined)}>Ver mi ruta</button>
          </div>
        </div>
      ) : (
        <Step kick={`Examen de nivel · ${questions[k]!.w.name} · ${k + 1} de ${questions.length}`} pct={(k / questions.length) * 100} title={questions[k]!.q.question}>
          <Challenge key={k} challenge={questions[k]!.q} onDone={answer} />
        </Step>
      )}
    </Modal>
  );
}
