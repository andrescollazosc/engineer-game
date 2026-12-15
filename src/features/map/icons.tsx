import type { ReactNode } from 'react';

const STROKE = { fill: 'none', stroke: '#fff', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const ICONS: Record<string, ReactNode> = {
  flag: <><path d="M-6 12V-12" /><path d="M-6 -12L10 -6L-6 0" fill="#fff" /></>,
  lens: <><circle cx="-3" cy="-3" r="8" /><path d="M3 3L10 10" /></>,
  doc: <><path d="M-8 -11H4L9 -6V11H-8Z" /><path d="M-4 -2H5M-4 3H5M-4 8H2" /></>,
  bot: <><rect x="-10" y="-6" width="20" height="15" rx="4" /><path d="M0 -6V-11" /><circle cx="0" cy="-12" r="1.5" fill="#fff" /><circle cx="-4" cy="1" r="1.2" fill="#fff" /><circle cx="4" cy="1" r="1.2" fill="#fff" /></>,
  gauge: <><path d="M-11 6A11 11 0 1 1 11 6" /><path d="M0 4L6 -6" /><circle cx="0" cy="4" r="1.5" fill="#fff" /></>,
  rocket: <><path d="M0 -13C7 -6 7 3 4 9H-4C-7 3 -7 -6 0 -13Z" /><circle cx="0" cy="-3" r="2.5" /><path d="M-4 6L-9 11M4 6L9 11" /></>,
  atom: <><ellipse rx="12" ry="5" /><ellipse rx="12" ry="5" transform="rotate(60)" /><ellipse rx="12" ry="5" transform="rotate(-60)" /><circle r="2" fill="#fff" /></>,
};

/** Ícono de estación, dibujado alrededor de (0,0) en unos 30×30. */
export function StationIcon({ name }: { name: string }) {
  return <g {...STROKE}>{ICONS[name] ?? ICONS.flag}</g>;
}

/** El mismo ícono en un SVG propio, para usarlo fuera del mapa. */
export function IconBadge({ name, size = 34 }: { name: string; size?: number }) {
  return (
    <svg viewBox="-16 -16 32 32" width={size} height={size} aria-hidden="true">
      <StationIcon name={name} />
    </svg>
  );
}
