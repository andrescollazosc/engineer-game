import { useState } from 'react';
import { WORLDS, type World } from '../content';
import { ExplorableWorld } from '../features/explorable/ExplorableWorld/ExplorableWorld';
import { RouteMap, type Station } from '../features/map/RouteMap/RouteMap';
import { ProfileDialog, WelcomeDialog } from '../features/profiles/ProfileDialog/ProfileDialog';
import { useGame } from '../features/progress/GameProvider';
import { worldScore } from '../features/progress/rules';
import type { Progress } from '../features/progress/types';
import { LessonRunner } from '../features/quiz/LessonRunner/LessonRunner';
import { MissionRunner } from '../features/quiz/MissionRunner/MissionRunner';
import { PlacementExam } from '../features/quiz/PlacementExam/PlacementExam';
import { Radar } from '../features/radar/Radar/Radar';
import { WorldPanel, type PanelActions } from '../features/world-panel/WorldPanel/WorldPanel';
import { Header } from './Header/Header';

type Overlay =
  | { kind: 'none' }
  | { kind: 'profiles' }
  | { kind: 'placement'; worlds: readonly World[] }
  | { kind: 'lesson'; world: World; index: number }
  | { kind: 'mission'; world: World }
  | { kind: 'explore'; world: World; xid: string };

function badge(world: World | null, p: Progress): string {
  if (!world) {
    const n = WORLDS.filter(w => p.place[w.id] != null).length;
    return n === WORLDS.length ? 'Hecho' : `${n}/${WORLDS.length}`;
  }
  if (world.lessons.length) return `${world.lessons.filter(l => p.stars[l.id]).length}/${world.lessons.length}`;
  const s = worldScore(world, p);
  return s == null ? '' : s.toFixed(1);
}

export function App() {
  const game = useGame();
  const { progress } = game;
  const [overlay, setOverlay] = useState<Overlay>({ kind: 'none' });
  const close = () => setOverlay({ kind: 'none' });

  const stations: Station[] = [
    { label: 'Salida: examen de nivel', short: 'Salida', color: '#26343d', icon: 'flag', badge: badge(null, progress) },
    ...WORLDS.map(w => ({ label: w.name, short: w.short, color: w.color, icon: w.icon, badge: badge(w, progress) })),
  ];
  const station = Math.min(progress.sel, WORLDS.length);

  const select = (i: number) => {
    game.select(i);
    if (innerWidth < 820) document.getElementById('world-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const actions: PanelActions = {
    placement: worlds => setOverlay({ kind: 'placement', worlds }),
    lesson: (world, index) => setOverlay({ kind: 'lesson', world, index }),
    mission: world => setOverlay({ kind: 'mission', world }),
    explore: (world, xid) => setOverlay({ kind: 'explore', world, xid }),
  };

  return (
    <>
      <Header onProfiles={() => setOverlay({ kind: 'profiles' })} />
      <main>
        <section className="band hero">
          <h1>De ingeniero a product engineer</h1>
          <p>Toca una estación del camino. Empieza en la salida: un examen de nivel de {WORLDS.length * 3} preguntas que fija tu punto de partida en los {WORLDS.length} mundos.</p>
          <RouteMap stations={stations} selected={station} onSelect={select} />
        </section>
        <section className="band lower">
          <div className="grid">
            <div id="world-panel"><WorldPanel worlds={WORLDS} station={station} actions={actions} /></div>
            <div className="card">
              <h2>Tu radar</h2>
              <p className="small">Cada eje va de 0 a 10 y sube con lo que demuestras: el examen de nivel, las lecciones y las misiones finales.</p>
              <Radar worlds={WORLDS} scores={WORLDS.map(w => worldScore(w, progress))} />
            </div>
          </div>
        </section>
      </main>

      {game.askName && overlay.kind === 'none' && <WelcomeDialog onClose={game.doneAsking} />}
      {overlay.kind === 'profiles' && <ProfileDialog onClose={close} />}
      {overlay.kind === 'placement' && (
        <PlacementExam worlds={overlay.worlds} onClose={next => {
          close();
          const i = WORLDS.findIndex(w => w.id === next);
          if (i >= 0) game.select(i + 1);
        }} />
      )}
      {overlay.kind === 'lesson' && (
        <LessonRunner key={overlay.index} world={overlay.world} index={overlay.index} onClose={close}
          onLesson={index => setOverlay({ kind: 'lesson', world: overlay.world, index })}
          onMission={() => setOverlay({ kind: 'mission', world: overlay.world })} />
      )}
      {overlay.kind === 'mission' && <MissionRunner world={overlay.world} onClose={close} />}
      {overlay.kind === 'explore' && (
        <ExplorableWorld world={overlay.world.explorable.find(x => x.id === overlay.xid)!} onClose={close} />
      )}
    </>
  );
}
