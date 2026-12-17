import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { Explorable } from '../../../content';
import { prefersReducedMotion } from '../../../shared/shuffle';
import { centerArt, pieceArt } from '../art';
import { BAND_TEXT, PIECE_ROUND, pieceBand } from '../../progress/rules';
import type { MachineState } from '../machine';

interface Props {
  world: Explorable;
  portrait: boolean;
  state: MachineState;
  found: readonly string[];
  /** Mejor ronda de cada pieza, en aciertos sobre PIECE_ROUND. */
  best: Readonly<Record<string, number>>;
  next: string | undefined;
  onPiece(id: string): void;
}

/** El dibujo del mundo: el centro, los cables y las siete piezas. */
export function Scene({ world: x, portrait, state, found, best, next, onPiece }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const engine = useRef<SVGGElement>(null);
  const flow = useRef<SVGCircleElement>(null);
  const [cx, cy] = x.center[portrait ? 'port' : 'land'];
  const [w, h] = x.view[portrait ? 'port' : 'land'];
  const ids = x.order;
  const nodes = ids.filter(id => x.pieces[id]!.kind === 'node');
  const ring = ids.find(id => x.pieces[id]!.kind === 'ring');
  const frame = ids.find(id => x.pieces[id]!.kind === 'frame');
  const explore = state.mode === 'explore';

  const cls = (id: string) => {
    const f = found.includes(id);
    return ['pc', !f && explore && 'locked', explore && id === next && !state.focus && 'next', id === state.focus && 'focus', f && 'done'].filter(Boolean).join(' ');
  };
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPiece(id);
    }
  };
  const piece = (id: string) => ({
    className: cls(id),
    'data-p': id,
    tabIndex: 0,
    role: 'button',
    'aria-label': x.pieces[id]!.name + (found.includes(id) ? ', encendida' : '') + (best[id] != null ? `, ${BAND_TEXT[pieceBand(best[id]!, PIECE_ROUND)].short} ${best[id]} de ${PIECE_ROUND}` : ''),
    onClick: () => onPiece(id),
    onKeyDown: (e: KeyboardEvent) => onKey(e, id),
  });

  // Anima la pieza, el motor y un punto que viaja por el cable.
  useEffect(() => {
    const p = state.pulse;
    const root = svg.current;
    if (!p || !root) return;
    const g = root.querySelector<SVGGElement>(`.pc[data-p="${p.piece}"]`);
    g?.classList.remove('act');
    void g?.getBoundingClientRect();
    g?.classList.add('act');
    engine.current?.classList.add('busy');
    const timers = [setTimeout(() => g?.classList.remove('act'), 2600), setTimeout(() => engine.current?.classList.remove('busy'), 1800)];
    const wire = root.querySelector<SVGPathElement>(`[data-wire="${p.piece}"]`);
    const dot = flow.current;
    let frameId = 0;
    if (wire?.getTotalLength && dot && !prefersReducedMotion()) {
      const len = wire.getTotalLength(), t0 = performance.now();
      dot.setAttribute('opacity', '1');
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 1600), u = k < 0.5 ? k * 2 : 2 - k * 2, pt = wire.getPointAtLength(len * u);
        dot.setAttribute('cx', String(pt.x));
        dot.setAttribute('cy', String(pt.y));
        if (k < 1) frameId = requestAnimationFrame(step);
        else dot.setAttribute('opacity', '0');
      };
      frameId = requestAnimationFrame(step);
    }
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frameId);
      dot?.setAttribute('opacity', '0');
    };
  }, [state.pulse]);

  return (
    <svg ref={svg} className="scene" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" role="group"
      aria-label={`${x.title}: ${x.centerName} en el centro y ${ids.length} piezas alrededor`}>
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfd8dc" /><stop offset="1" stopColor="#7f8f97" /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffe2b8" /><stop offset="1" stopColor="#ff8a3d" /></radialGradient>
      </defs>
      {frame && (() => {
        const p = x.pieces[frame]!;
        return (
          <g {...piece(frame)}>
            <rect className="halo" x="34" y="34" width={w - 68} height={h - 68} rx="34" fill="none" stroke="#ffd9a8" strokeWidth="14" />
            <g className="art">
              <rect className="fence" x="40" y="40" width={w - 80} height={h - 80} rx="30" fill="none" stroke={p.color} strokeWidth="5" strokeDasharray="14 10" />
              <rect x="40" y="40" width={w - 80} height={h - 80} rx="30" fill="none" stroke="transparent" strokeWidth="28" />
              <rect x={w / 2 - 70} y="22" width="140" height="36" rx="18" fill={p.color} />
            </g>
            <text className="lab" x={w / 2} y="47" style={{ strokeWidth: 0, fill: '#2a1f45' }}>{p.name}</text>
            <Badge score={best[frame]} x={w / 2} y={66} />
          </g>
        );
      })()}
      {nodes.map(id => {
        const [px, py] = x.pieces[id]![portrait ? 'port' : 'land']!;
        return <path key={id} className={`wire${found.includes(id) ? ' on' : ''}`} data-wire={id} d={`M${cx} ${cy}L${px} ${py}`} />;
      })}
      {ring && (() => {
        const p = x.pieces[ring]!;
        return (
          <g {...piece(ring)}>
            <circle className="halo" cx={cx} cy={cy} r="150" />
            <g className="art">
              <circle cx={cx} cy={cy} r="122" fill="none" stroke={p.color} strokeWidth="10" strokeDasharray="40 16" />
              <circle cx={cx} cy={cy} r="122" fill="none" stroke="transparent" strokeWidth="34" />
              <g className={`loopspin${found.includes(ring) ? ' on' : ''}`} style={{ transformOrigin: `${cx}px ${cy}px` }}>
                <path d={`M${cx + 122} ${cy}l-12 -16h24z`} fill={p.color} />
                <path d={`M${cx - 122} ${cy}l12 16h-24z`} fill={p.color} />
                <circle cx={cx} cy={cy - 122} r="9" fill="#f6efe2" />
                {x.id === 'evals' && (
                  <>
                    <circle cx={cx} cy={cy + 122} r="9" fill="#f6efe2" />
                    <circle cx={cx + 86} cy={cy - 86} r="7" fill="#f6efe2" />
                    <circle cx={cx - 86} cy={cy + 86} r="7" fill="#f6efe2" />
                  </>
                )}
              </g>
            </g>
            <text className="lab" x={cx} y={cy + 162}>{p.name}</text>
            <Badge score={best[ring]} x={cx} y={cy + 172} />
          </g>
        );
      })()}
      <g ref={engine} className="engine" transform={`translate(${cx},${cy})`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: centerArt(x.id) }} />
      {nodes.map(id => {
        const p = x.pieces[id]!;
        const [px, py] = p[portrait ? 'port' : 'land']!;
        return (
          <g key={id} {...piece(id)} transform={`translate(${px},${py})`}>
            <circle className="halo" r="82" />
            <g className="art" dangerouslySetInnerHTML={{ __html: pieceArt(p.art!, p.color) }} />
            <text className="lab" y={p.labelY ?? 82}>{p.name}</text>
            <Badge score={best[id]} x={0} y={(p.labelY ?? 82) + 10} />
          </g>
        );
      })}
      <circle ref={flow} r="8" fill="#fff4e0" stroke="#ff8a3d" strokeWidth="3" opacity="0" />
    </svg>
  );
}

/** Etiqueta con el mejor puntaje de la pieza, centrada en x y con el borde superior en y. */
function Badge({ score, x, y }: { score: number | undefined; x: number; y: number }) {
  if (score == null) return null;
  const band = pieceBand(score, PIECE_ROUND);
  const text = `${BAND_TEXT[band].short} ${score}/${PIECE_ROUND}`;
  const width = 24 + text.length * 8.4;
  return (
    <g className={`badge ${band}`} aria-hidden="true">
      <rect x={x - width / 2} y={y} width={width} height="26" rx="13" />
      <text x={x} y={y + 18}>{text}</text>
    </g>
  );
}
