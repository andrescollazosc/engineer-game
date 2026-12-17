import { touchDay } from './days';
import { diagGain, lessonGain, missionGain, pieceGain, piecePasses } from './rules';
import type { ExplorableProgress, Progress, Profile, Profiles } from './types';

export interface GameState {
  profiles: Profiles;
  progress: Progress;
}

export type GameAction =
  | { type: 'select'; station: number }
  | { type: 'placementDone'; results: Record<string, number>; xp: number; today: string }
  | { type: 'lessonDone'; lessonId: string; stars: number; today: string }
  | { type: 'missionDone'; worldId: string; score: number; crit: boolean[]; today: string }
  | { type: 'draft'; worldId: string; text: string }
  | { type: 'explorableIntro'; xid: string }
  | { type: 'pieceScored'; xid: string; piece: string; correct: number; total: number; today: string }
  | { type: 'diagDone'; xid: string; ok: number; today: string }
  | { type: 'switchProfile'; id: string; progress: Progress }
  | { type: 'createProfile'; profile: Profile; progress: Progress }
  | { type: 'updateProfile'; name: string; av: string }
  | { type: 'deleteProfile'; next: string; progress: Progress }
  | { type: 'importProgress'; progress: Progress };

const blankExplorable = (): ExplorableProgress => ({ found: [], diag: null, intro: false });

function gain(p: Progress, xp: number, today: string): Progress {
  return { ...p, xp: p.xp + xp, days: touchDay(p.days, today) };
}

function withExplorable(p: Progress, xid: string, change: (x: ExplorableProgress) => ExplorableProgress): Progress {
  return { ...p, xw: { ...p.xw, [xid]: change(p.xw[xid] ?? blankExplorable()) } };
}

function progressReducer(p: Progress, a: GameAction): Progress {
  switch (a.type) {
    case 'select':
      return { ...p, sel: a.station };
    case 'placementDone':
      return gain({ ...p, place: { ...p.place, ...a.results } }, a.xp, a.today);
    case 'lessonDone': {
      const prev = p.stars[a.lessonId] ?? 0;
      const stars = a.stars > prev ? { ...p.stars, [a.lessonId]: a.stars } : p.stars;
      return gain({ ...p, stars }, lessonGain(prev, a.stars), a.today);
    }
    case 'missionDone': {
      const prev = p.bosses[a.worldId]?.score ?? 0;
      const next = { ...p, bosses: { ...p.bosses, [a.worldId]: { score: a.score, crit: a.crit, at: a.today } }, drafts: { ...p.drafts, [a.worldId]: '' } };
      return gain(next, missionGain(prev, a.score), a.today);
    }
    case 'draft':
      return { ...p, drafts: { ...p.drafts, [a.worldId]: a.text } };
    case 'explorableIntro':
      return withExplorable(p, a.xid, x => ({ ...x, intro: true }));
    case 'pieceScored': {
      const x = p.xw[a.xid];
      const prev = x?.best?.[a.piece];
      const found = x?.found.includes(a.piece) ?? false;
      const best = Math.max(prev ?? 0, a.correct);
      const passes = piecePasses(a.correct, a.total);
      const next = withExplorable(p, a.xid, e => ({
        ...e,
        best: { ...e.best, [a.piece]: best },
        found: passes && !found ? [...e.found, a.piece] : e.found,
      }));
      if (!passes) return next;
      return gain(next, pieceGain(found ? (prev ?? a.correct) : null, a.correct), a.today);
    }
    case 'diagDone': {
      const prev = p.xw[a.xid]?.diag ?? null;
      if (prev != null && a.ok <= prev) return p;
      return gain(withExplorable(p, a.xid, x => ({ ...x, diag: Math.max(prev ?? 0, a.ok) })), diagGain(prev, a.ok), a.today);
    }
    default:
      return p;
  }
}

export function gameReducer(s: GameState, a: GameAction): GameState {
  switch (a.type) {
    case 'switchProfile':
      return { profiles: { ...s.profiles, cur: a.id }, progress: a.progress };
    case 'createProfile':
      return { profiles: { cur: a.profile.id, list: [...s.profiles.list, a.profile] }, progress: a.progress };
    case 'updateProfile':
      return { ...s, profiles: { ...s.profiles, list: s.profiles.list.map(p => (p.id === s.profiles.cur ? { ...p, name: a.name, av: a.av } : p)) } };
    case 'deleteProfile':
      return { profiles: { cur: a.next, list: s.profiles.list.filter(p => p.id !== s.profiles.cur) }, progress: a.progress };
    case 'importProgress':
      return { ...s, progress: a.progress };
    default:
      return { ...s, progress: progressReducer(s.progress, a) };
  }
}
