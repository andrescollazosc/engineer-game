export interface ExplorableProgress {
  found: string[];
  /** Mejor ronda de cada pieza, en aciertos sobre PIECE_ROUND. Las partidas viejas no lo tienen. */
  best?: Record<string, number>;
  /** Mejor ronda del modo diagnóstico, de 0 a 4. */
  diag: number | null;
  intro: boolean;
}

export interface MissionResult {
  score: number;
  crit: boolean[];
  at: string;
}

/** Forma guardada en localStorage. Los nombres de campo son los del juego original para no perder progreso. */
export interface Progress {
  xp: number;
  place: Record<string, number>;
  stars: Record<string, number>;
  bosses: Record<string, MissionResult>;
  drafts: Record<string, string>;
  /** Estación seleccionada en el mapa: 0 es la salida, 1..6 los mundos. */
  sel: number;
  days: string[];
  xw: Record<string, ExplorableProgress>;
}

export interface Profile {
  id: string;
  name: string;
  av: string;
}

export interface Profiles {
  cur: string;
  list: Profile[];
}
