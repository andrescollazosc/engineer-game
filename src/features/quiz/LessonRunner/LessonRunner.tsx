import { useState } from 'react';
import type { World } from '../../../content';
import { Burst } from '../../../shared/Burst/Burst';
import { Modal, Step } from '../../../shared/Modal/Modal';
import { RichText } from '../../../shared/RichText/RichText';
import { useGame } from '../../progress/GameProvider';
import { LESSON_ROUND, lessonGain, lessonStars, nextLesson } from '../../progress/rules';
import { draw } from '../../../shared/shuffle';
import { Challenge } from '../Challenge/Challenge';

interface Props {
  world: World;
  index: number;
  onLesson(index: number): void;
  onMission(): void;
  onClose(): void;
}

const starText = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

/** Una lección: primero las tarjetas, después unos retos al azar del banco. Las estrellas salen de los errores. */
export function LessonRunner({ world, index, onLesson, onMission, onClose }: Props) {
  const game = useGame();
  const lesson = world.lessons[index]!;
  const [challenges] = useState(() => draw(lesson.challenges, LESSON_ROUND));
  const total = lesson.cards.length + challenges.length;
  const [k, setK] = useState(0);
  const [misses, setMisses] = useState(0);
  const [result, setResult] = useState<{ stars: number; gain: number } | null>(null);
  const kick = `${world.name} · Lección ${index + 1}: ${lesson.title}`;

  const advance = (missed: boolean) => {
    const m = misses + (missed ? 1 : 0);
    setMisses(m);
    if (k + 1 < total) {
      setK(k + 1);
      return;
    }
    const stars = lessonStars(m);
    setResult({ stars, gain: lessonGain(game.progress.stars[lesson.id] ?? 0, stars) });
    game.lessonDone(lesson.id, stars);
  };

  if (result) {
    const after = { ...game.progress, stars: { ...game.progress.stars, [lesson.id]: Math.max(result.stars, game.progress.stars[lesson.id] ?? 0) } };
    const nx = nextLesson(world, after);
    return (
      <Modal label={lesson.title} onClose={onClose}>
        <div className="result">
          <Burst />
          <div className="kick">{lesson.title}</div>
          <div className="stars" aria-label={`${result.stars} de 3 estrellas`}>{starText(result.stars)}</div>
          <div className="big">+{result.gain} XP</div>
          <p>{misses === 0 ? 'Sin errores. Impecable.' : misses === 1 ? 'Un error. Muy bien.' : `${misses} errores. Repite la lección cuando quieras para sacar las tres estrellas.`}</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            {nx !== -1 ? (
              <button className="btn" autoFocus onClick={() => onLesson(nx)}>Siguiente lección</button>
            ) : world.mission ? (
              <button className="btn" autoFocus onClick={onMission}>Ir a la misión final</button>
            ) : null}
            <button className="btn ghost" onClick={onClose}>Volver al mapa</button>
          </div>
        </div>
      </Modal>
    );
  }

  const pct = (k / total) * 100;
  if (k < lesson.cards.length) {
    return (
      <Modal label={lesson.title} onClose={onClose}>
        <Step kick={kick} pct={pct} title={lesson.title}>
          <div className="lesson"><RichText text={lesson.cards[k]!} /></div>
          <div className="row">
            {k > 0 && <button className="btn ghost" onClick={() => setK(k - 1)}>Atrás</button>}
            <button className="btn" autoFocus key={k} onClick={() => advance(false)}>{k === lesson.cards.length - 1 ? 'A los retos' : 'Siguiente'}</button>
            <span className="small">{k + 1} de {lesson.cards.length}</span>
          </div>
        </Step>
      </Modal>
    );
  }

  const challenge = challenges[k - lesson.cards.length]!;
  return (
    <Modal label={lesson.title} onClose={onClose}>
      <Step kick={`${kick} · Reto`} pct={pct} title={challenge.question}>
        <Challenge key={k} challenge={challenge} onDone={ok => advance(!ok)} />
      </Step>
    </Modal>
  );
}
