import { useState } from 'react';
import type { World } from '../../../content';
import { Burst } from '../../../shared/Burst/Burst';
import { Modal, Step } from '../../../shared/Modal/Modal';
import { useGame } from '../../progress/GameProvider';
import { missionGain } from '../../progress/rules';

interface Props {
  world: World;
  onClose(): void;
}

const MIN_ANSWER = 60;

/**
 * Misión final: una respuesta abierta que la persona se califica con la rúbrica.
 * El juego original la hacía calificar por Claude dentro de claude.ai; aquí no hay modelo disponible.
 */
export function MissionRunner({ world, onClose }: Props) {
  const game = useGame();
  const mission = world.mission!;
  const [phase, setPhase] = useState<'write' | 'check' | 'result'>('write');
  const [hint, setHint] = useState('');
  const [crit, setCrit] = useState<boolean[]>(() => mission.criteria.map(() => false));
  const [result, setResult] = useState<{ score: number; gain: number } | null>(null);
  const draft = game.progress.drafts[world.id] ?? '';

  const grade = () => {
    const score = Math.round((crit.filter(Boolean).length / crit.length) * 100) / 10;
    setResult({ score, gain: missionGain(game.progress.bosses[world.id]?.score ?? 0, score) });
    game.missionDone(world.id, score, crit);
    setPhase('result');
  };

  return (
    <Modal label="Misión final" onClose={onClose}>
      {phase === 'write' && (
        <Step kick={`${world.name} · Misión final`} pct={85} title={mission.title}>
          <div className="lesson">{mission.prompt}</div>
          <p><label htmlFor="mission-answer" className="small">Tu respuesta. Después la revisas con una rúbrica de {mission.criteria.length} criterios.</label></p>
          <textarea id="mission-answer" placeholder={mission.placeholder} value={draft} onChange={e => game.saveDraft(world.id, e.target.value)} />
          <div className="row">
            <button className="btn" onClick={() => (draft.trim().length < MIN_ANSWER ? setHint('Escribe un poco más: al menos un par de líneas.') : setPhase('check'))}>
              Revisar con la rúbrica
            </button>
            <span className="small" role="status">{hint}</span>
          </div>
        </Step>
      )}
      {phase === 'check' && (
        <Step kick="Misión final · autoevaluación" pct={90} title="Marca lo que tu respuesta cubre">
          <p className="small">Sé honesto: solo marca lo que escribiste.</p>
          <div className="opts">
            {mission.criteria.map((c, i) => (
              <button key={i} className="opt" aria-pressed={crit[i]} onClick={() => setCrit(cs => cs.map((v, j) => (j === i ? !v : v)))}>{c}</button>
            ))}
          </div>
          <div className="row"><button className="btn" onClick={grade}>Calcular nota</button></div>
        </Step>
      )}
      {phase === 'result' && result && (
        <div className="result">
          <Burst />
          <div className="kick">Misión final · autoevaluación</div>
          <div className="big">{result.score.toFixed(1)} / 10</div>
          <p>+{result.gain} XP</p>
          <ul className="crit">
            {mission.criteria.map((c, i) => <li key={i} className={crit[i] ? 'y' : 'n'}>{c}</li>)}
          </ul>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn ghost" onClick={() => { setCrit(mission.criteria.map(() => false)); setPhase('write'); }}>Intentar de nuevo</button>
            <button className="btn" autoFocus onClick={onClose}>Volver al mapa</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
