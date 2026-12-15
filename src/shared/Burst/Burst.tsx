import { useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../shuffle';

const COLORS = ['#ff5a3c', '#2f8fd0', '#16a06f', '#f2a900', '#7a5af5', '#139fc4'];

/** Confeti al terminar algo. No se dibuja si la persona pidió menos movimiento. */
export function Burst() {
  const [bits] = useState(() =>
    Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      const d = 90 + Math.random() * 70;
      return { color: COLORS[i % COLORS.length]!, dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d) };
    }),
  );
  if (prefersReducedMotion()) return null;
  return (
    <div className="burst" aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ background: b.color, '--dx': `${b.dx}px`, '--dy': `${b.dy}px` } as CSSProperties} />
      ))}
    </div>
  );
}
