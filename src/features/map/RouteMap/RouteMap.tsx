import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { prefersReducedMotion } from '../../../shared/shuffle';
import { StationIcon } from '../icons';
import './RouteMap.css';

export interface Station {
  label: string;
  short: string;
  color: string;
  icon: string;
  badge: string;
}

interface Props {
  stations: Station[];
  selected: number;
  onSelect(i: number): void;
}

const ROAD = 'M60 455C190 455 200 345 300 355S430 470 540 420S580 270 680 285S850 395 885 300S880 150 945 120';
/** Dónde cae cada estación a lo largo del camino, de 0 a 1. */
const STOPS = [0, 0.16, 0.32, 0.49, 0.66, 0.83, 1];
const TREES: [number, number][] = [[90, 300], [250, 280], [640, 255], [960, 240], [420, 470], [760, 480]];

export function RouteMap({ stations, selected, onSelect }: Props) {
  const road = useRef<SVGPathElement>(null);
  const bot = useRef<SVGGElement>(null);
  const botAt = useRef<number | null>(null);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);

  useLayoutEffect(() => {
    const path = road.current;
    if (!path?.getTotalLength) return;
    const len = path.getTotalLength();
    setPoints(STOPS.map(f => path.getPointAtLength(len * f)));
  }, []);

  useEffect(() => {
    const path = road.current, g = bot.current;
    if (!path?.getTotalLength || !g) return;
    const len = path.getTotalLength();
    const place = (l: number) => {
      botAt.current = l;
      const p = path.getPointAtLength(l), ahead = path.getPointAtLength(Math.min(len, l + 2)), behind = path.getPointAtLength(Math.max(0, l - 2));
      const dir = ahead.x - behind.x < 0 ? -1 : 1;
      g.setAttribute('transform', `translate(${p.x.toFixed(1)},${(p.y - 60).toFixed(1)}) scale(${dir},1)`);
    };
    const to = len * (STOPS[selected] ?? 0), from = botAt.current;
    if (from == null || prefersReducedMotion() || Math.abs(to - from) < 1) {
      place(to);
      return;
    }
    const t0 = performance.now(), dur = Math.min(1900, 350 + Math.abs(to - from) * 1.5);
    let frame = 0;
    const step = (now: number) => {
      let k = Math.min(1, (now - t0) / dur);
      k = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      place(from + (to - from) * k);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [selected]);

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(i);
    }
  };

  return (
    <div className="mapwrap">
      <svg className="route-map" viewBox="0 0 1000 520" role="group" aria-label={`Mapa de la ruta con ${stations.length} estaciones`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky1)" /><stop offset="1" stopColor="var(--sky2)" /></linearGradient>
          <linearGradient id="bodyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7b5f" /><stop offset="1" stopColor="#e2452a" /></linearGradient>
        </defs>
        <rect width="1000" height="520" fill="url(#sky)" />
        <circle cx="860" cy="70" r="34" fill="var(--sun)" opacity=".95" />
        <g className="cloud"><ellipse cx="160" cy="70" rx="46" ry="16" fill="#fff" opacity=".85" /><ellipse cx="190" cy="60" rx="30" ry="16" fill="#fff" opacity=".85" /></g>
        <g className="cloud b"><ellipse cx="560" cy="48" rx="54" ry="15" fill="#fff" opacity=".7" /><ellipse cx="530" cy="40" rx="28" ry="13" fill="#fff" opacity=".7" /></g>
        <path d="M0 230C120 180 220 210 330 190S560 150 680 185S880 170 1000 150V520H0Z" fill="var(--hill1)" />
        <path d="M0 320C140 270 260 300 380 285S600 240 720 270S900 250 1000 235V520H0Z" fill="var(--hill2)" />
        <path d="M0 420C160 390 300 410 450 395S720 370 1000 380V520H0Z" fill="var(--hill3)" />
        <g opacity=".9">
          {TREES.map(([x, y]) => (
            <g key={`${x}-${y}`} transform={`translate(${x},${y})`}>
              <rect x="-3" y="0" width="6" height="16" fill="var(--trunk)" /><circle cy="-6" r="14" fill="var(--leaf)" /><path d="M-14 -6A14 14 0 0 0 14 -6" fill="var(--leaf2)" />
            </g>
          ))}
        </g>
        <path d={ROAD} fill="none" stroke="var(--road2)" strokeWidth="42" strokeLinecap="round" />
        <path ref={road} d={ROAD} fill="none" stroke="var(--road)" strokeWidth="34" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 14" opacity=".8" />
        <g>
          {points.map((p, i) => {
            const s = stations[i];
            if (!s) return null;
            return (
              <g key={i} className="st" tabIndex={0} role="button" aria-label={s.label} aria-pressed={selected === i}
                transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`} onClick={() => onSelect(i)} onKeyDown={e => onKey(e, i)}>
                <ellipse cy="30" rx="34" ry="8" fill="#00000026" />
                <circle r="31" fill={s.color} className="ring" stroke="#fff" strokeWidth={selected === i ? 6 : 4} />
                <circle r="31" fill="none" stroke="#00000022" strokeWidth="2" transform="translate(0,2)" />
                <path d="M-27 -10A28 28 0 0 1 27 -10" fill="none" stroke="#ffffff40" strokeWidth="5" strokeLinecap="round" />
                <StationIcon name={s.icon} />
                <text className="lbl" y="58">{s.short}</text>
                {s.badge && (
                  <g transform="translate(24,-24)">
                    <rect x="-19" y="-12" width="38" height="22" rx="11" fill="#fff" stroke={s.color} strokeWidth="2" />
                    <text className="bdg" y="4" fill={s.color}>{s.badge}</text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
        <g ref={bot} aria-hidden="true">
          <g className="bob">
            <ellipse cx="0" cy="30" rx="20" ry="5" fill="#00000033" />
            <circle cx="-10" cy="24" r="6" fill="#26343d" /><circle cx="10" cy="24" r="6" fill="#26343d" />
            <rect x="-17" y="-6" width="34" height="28" rx="9" fill="url(#bodyg)" />
            <rect x="-17" y="-6" width="34" height="9" rx="6" fill="#ffffff2e" />
            <rect x="-12" y="-30" width="24" height="22" rx="7" fill="#ff6a4d" />
            <rect x="-9" y="-26" width="18" height="12" rx="4" fill="#15303d" />
            <circle cx="-4" cy="-20" r="2.2" fill="#7ee8ff" /><circle cx="4" cy="-20" r="2.2" fill="#7ee8ff" />
            <path d="M0 -30V-38" stroke="#26343d" strokeWidth="2" /><circle cx="0" cy="-40" r="3.5" fill="#ffd23f" />
            <path d="M-8 6H8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
          </g>
        </g>
      </svg>
    </div>
  );
}
