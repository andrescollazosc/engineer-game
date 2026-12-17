import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { dayKey } from './days';
import { gameReducer, type GameState } from './gameReducer';
import { blankProgress, cleanName, loadProfiles, loadProgress, removeProgress, saveProfiles, saveProgress } from './storage';
import type { Progress, Profile, Profiles } from './types';

interface Game {
  profiles: Profiles;
  me: Profile;
  progress: Progress;
  /** Primera visita y sin progreso: hay que preguntar el nombre. */
  askName: boolean;
  doneAsking(): void;
  select(station: number): void;
  placementDone(results: Record<string, number>, xp: number): void;
  lessonDone(lessonId: string, stars: number): void;
  missionDone(worldId: string, score: number, crit: boolean[]): void;
  saveDraft(worldId: string, text: string): void;
  explorableIntro(xid: string): void;
  pieceScored(xid: string, piece: string, correct: number, total: number): void;
  diagDone(xid: string, ok: number): void;
  switchProfile(id: string): void;
  createProfile(name: string, av: string): void;
  updateProfile(name: string, av: string): void;
  deleteProfile(): void;
  importProgress(progress: Progress): void;
}

const GameContext = createContext<Game | null>(null);

function init(): GameState & { askName: boolean } {
  const { profiles, firstVisit } = loadProfiles();
  const progress = loadProgress(profiles.cur);
  if (firstVisit) saveProfiles(profiles);
  return { profiles, progress, askName: firstVisit && progress.xp === 0 };
}

const systemClock = () => new Date();

export function GameProvider({ children, now = systemClock }: { children: ReactNode; now?: () => Date }) {
  const [initial] = useState(init);
  const [state, dispatch] = useReducer(gameReducer, initial);
  const [askName, setAskName] = useState(initial.askName);
  const { profiles, progress } = state;

  useEffect(() => saveProfiles(profiles), [profiles]);
  useEffect(() => saveProgress(profiles.cur, progress), [profiles.cur, progress]);

  const game = useMemo<Game>(() => {
    const today = () => dayKey(now());
    const me = profiles.list.find(p => p.id === profiles.cur)!;
    return {
      profiles,
      me,
      progress,
      askName,
      doneAsking: () => setAskName(false),
      select: station => dispatch({ type: 'select', station }),
      placementDone: (results, xp) => dispatch({ type: 'placementDone', results, xp, today: today() }),
      lessonDone: (lessonId, stars) => dispatch({ type: 'lessonDone', lessonId, stars, today: today() }),
      missionDone: (worldId, score, crit) => dispatch({ type: 'missionDone', worldId, score, crit, today: today() }),
      saveDraft: (worldId, text) => dispatch({ type: 'draft', worldId, text }),
      explorableIntro: xid => dispatch({ type: 'explorableIntro', xid }),
      pieceScored: (xid, piece, correct, total) => dispatch({ type: 'pieceScored', xid, piece, correct, total, today: today() }),
      diagDone: (xid, ok) => dispatch({ type: 'diagDone', xid, ok, today: today() }),
      switchProfile: id => {
        if (id !== profiles.cur) dispatch({ type: 'switchProfile', id, progress: loadProgress(id) });
      },
      createProfile: (name, av) => {
        const id = 'p' + now().getTime().toString(36);
        dispatch({ type: 'createProfile', profile: { id, name: cleanName(name), av }, progress: blankProgress() });
      },
      updateProfile: (name, av) => dispatch({ type: 'updateProfile', name: cleanName(name) || me.name, av }),
      deleteProfile: () => {
        const rest = profiles.list.filter(p => p.id !== profiles.cur);
        if (!rest.length) return;
        removeProgress(profiles.cur);
        const next = rest[0]!.id;
        dispatch({ type: 'deleteProfile', next, progress: loadProgress(next) });
      },
      importProgress: p => dispatch({ type: 'importProgress', progress: p }),
    };
  }, [profiles, progress, askName, now]);

  return <GameContext.Provider value={game}>{children}</GameContext.Provider>;
}

export function useGame(): Game {
  const game = useContext(GameContext);
  if (!game) throw new Error('useGame necesita estar dentro de <GameProvider>');
  return game;
}
