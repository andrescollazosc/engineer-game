import { adoptProgress } from './storage';
import type { Progress, Profile } from './types';

const APP = 'ruta-product-engineer';

export interface ExportFile {
  app: typeof APP;
  v: 1;
  name: string;
  av: string;
  exported: string;
  st: Progress;
}

export function exportFile(me: Profile, progress: Progress, today: string): { filename: string; text: string } {
  const data: ExportFile = { app: APP, v: 1, name: me.name, av: me.av, exported: today, st: progress };
  const slug = me.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'perfil';
  return { filename: `ruta-pe-${slug}.json`, text: JSON.stringify(data, null, 1) };
}

export interface ImportedFile {
  name: string;
  progress: Progress;
}

/** Devuelve null si el archivo no es un progreso de este juego. */
export function readImport(text: string): ImportedFile | null {
  let d: unknown;
  try {
    d = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof d !== 'object' || d === null) return null;
  const f = d as Partial<ExportFile>;
  if (f.app !== APP || !f.st || typeof f.st.xp !== 'number') return null;
  return { name: String(f.name || 'sin nombre'), progress: adoptProgress(f.st) };
}

export function download(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
