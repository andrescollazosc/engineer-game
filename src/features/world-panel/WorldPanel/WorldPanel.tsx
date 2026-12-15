import type { World } from '../../../content';
import { useGame } from '../../progress/GameProvider';
import { PLACEMENT_PER_WORLD, nextLesson, worldScore } from '../../progress/rules';
import { IconBadge } from '../../map/icons';
import './WorldPanel.css';

export interface PanelActions {
  placement(worlds: readonly World[]): void;
  lesson(world: World, index: number): void;
  mission(world: World): void;
  explore(world: World, xid: string): void;
}

interface Props {
  worlds: readonly World[];
  station: number;
  actions: PanelActions;
}

export function WorldPanel({ worlds, station, actions }: Props) {
  return (
    <div className="card" aria-live="polite">
      {station === 0 ? <StartPanel worlds={worlds} actions={actions} /> : <WorldDetail world={worlds[station - 1]!} actions={actions} />}
    </div>
  );
}

function StartPanel({ worlds, actions }: { worlds: readonly World[]; actions: PanelActions }) {
  const { progress } = useGame();
  const pending = worlds.filter(w => progress.place[w.id] == null);
  const label = pending.length === 0 ? 'Repetir el examen' : pending.length === worlds.length ? 'Empezar el examen' : `Seguir el examen (${pending.length} mundos)`;
  return (
    <>
      <div className="whead">
        <div className="wbadge" style={{ background: '#26343d' }}><IconBadge name="flag" /></div>
        <div><h2>Salida: examen de nivel</h2><p className="small">3 preguntas por mundo · unos 6 minutos</p></div>
      </div>
      <p>No es para sacar 10: es para saber dónde empiezas de verdad. Cada respuesta trae su explicación, así que ya aprendes algo en el examen.</p>
      <div className="chips">
        {worlds.map(w => <span key={w.id} style={{ color: w.color }}>{w.short}: {progress.place[w.id] != null ? `${progress.place[w.id]}/${PLACEMENT_PER_WORLD}` : '—'}</span>)}
      </div>
      <div className="row">
        <button className="btn" onClick={() => actions.placement(pending.length ? pending : worlds)}>{label}</button>
      </div>
    </>
  );
}

function WorldDetail({ world, actions }: { world: World; actions: PanelActions }) {
  const { progress } = useGame();
  const score = worldScore(world, progress);
  const placed = progress.place[world.id];
  return (
    <>
      <div className="whead">
        <div className="wbadge" style={{ background: world.color }}><IconBadge name={world.icon} /></div>
        <div><h2>{world.name}</h2><p className="small">Tu nivel: <b>{score == null ? 'sin medir' : score.toFixed(1)}</b></p></div>
      </div>
      <div className="chips">{world.skills.map(s => <span key={s}>{s}</span>)}</div>
      <div className="row">
        <button className="btn ghost" onClick={() => actions.placement([world])}>{placed != null ? `Repetir examen de nivel (${placed}/${PLACEMENT_PER_WORLD})` : `Examen de nivel · ${PLACEMENT_PER_WORLD} preguntas`}</button>
      </div>
      {world.explorable.map(x => <ExplorableCard key={x.id} world={world} xid={x.id} onOpen={() => actions.explore(world, x.id)} />)}
      {world.lessons.length ? <LessonList world={world} actions={actions} /> : <Upcoming world={world} />}
    </>
  );
}

function ExplorableCard({ world, xid, onOpen }: { world: World; xid: string; onOpen(): void }) {
  const { progress } = useGame();
  const x = world.explorable.find(e => e.id === xid)!;
  const s = progress.xw[xid];
  const n = s?.found.length ?? 0, total = x.order.length;
  const status = n === 0 ? x.card
    : n < total ? `${n} de ${total} ${x.words.unit} ${x.words.on}.`
    : `${x.words.the} ${total} ${x.words.unit} ${x.words.on}${s?.diag != null ? ` · ${x.words.mode.toLowerCase()} ${s.diag}/4` : ''}.`;
  return (
    <div className="hwcard" style={{ backgroundColor: x.bg }}>
      <div><b>{x.title}</b><span>{status}</span></div>
      <button className="btn" data-xw={xid} onClick={onOpen}>{n === 0 ? 'Entrar' : n < total ? 'Seguir explorando' : 'Volver a entrar'}</button>
    </div>
  );
}

function LessonList({ world, actions }: { world: World; actions: PanelActions }) {
  const { progress } = useGame();
  const nx = nextLesson(world, progress), allDone = nx === -1;
  const mission = world.mission;
  const missionResult = progress.bosses[world.id];
  return (
    <ul className="nodes">
      {world.lessons.map((l, i) => {
        const stars = progress.stars[l.id] ?? 0;
        const cls = stars ? 'done' : i === nx ? 'next' : nx !== -1 && i > nx ? 'lock' : '';
        return (
          <li key={l.id}>
            <button className={`node ${cls}`} disabled={cls === 'lock'} onClick={() => actions.lesson(world, i)}>
              <span className="dot">{i + 1}</span>
              <span className="t">{l.title}</span>
              {stars > 0 && <span className="s" aria-label={`${stars} de 3 estrellas`}>{'★'.repeat(stars) + '☆'.repeat(3 - stars)}</span>}
            </button>
          </li>
        );
      })}
      {mission && (
        <li>
          <button className={`node boss ${allDone ? (missionResult ? 'done' : 'next') : 'lock'}`} disabled={!allDone} onClick={() => actions.mission(world)}>
            <span className="dot">!</span>
            <span className="t">Misión final: {mission.title.charAt(0).toLowerCase() + mission.title.slice(1)}{allDone ? '' : ` · se abre al terminar las ${world.lessons.length} lecciones`}</span>
            <span className="s">{missionResult ? missionResult.score.toFixed(1) : ''}</span>
          </button>
        </li>
      )}
    </ul>
  );
}

function Upcoming({ world }: { world: World }) {
  return (
    <div className="note">
      <b>Lecciones en construcción.</b> Por ahora este mundo tiene su examen de nivel{world.explorable.length ? ' y el mundo explorable de arriba' : ''}. Lo que viene:
      <ul>{world.upcoming.map(s => <li key={s}>{s}</li>)}</ul>
    </div>
  );
}
