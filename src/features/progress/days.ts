export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Agrega el día de hoy si falta y conserva los últimos 60. */
export function touchDay(days: string[], today: string): string[] {
  return days.includes(today) ? days : [...days, today].slice(-60);
}

/** Días seguidos jugados hasta hoy; si hoy aún no juega, cuenta hasta ayer. */
export function streak(days: string[], now: Date): number {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
