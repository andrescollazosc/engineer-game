import type { World } from '../../../content';
import './Radar.css';

interface Props {
  worlds: readonly World[];
  scores: (number | null)[];
}

const CX = 200, CY = 178, R = 118;

export function Radar({ worlds, scores }: Props) {
  const n = worlds.length;
  const pt = (i: number, v: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [CX + (Math.cos(a) * R * v) / 10, CY + (Math.sin(a) * R * v) / 10];
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map(x => x.toFixed(1)).join(',')).join(' ');
  return (
    <>
      <svg className="radar" viewBox="0 0 400 360" role="img" aria-label="Radar de nivel por mundo">
        {[2.5, 5, 7.5, 10].map(v => <polygon key={v} points={poly(worlds.map(() => v))} fill="none" stroke="var(--line)" strokeWidth="1.5" />)}
        {worlds.map((w, i) => { const [x, y] = pt(i, 10); return <line key={w.id} x1={CX} y1={CY} x2={x} y2={y} stroke="var(--line)" />; })}
        {scores.some(s => s != null) && <polygon points={poly(scores.map(s => s ?? 0))} fill="#ff5a3c55" stroke="#ff5a3c" strokeWidth="2.5" />}
        {worlds.map((w, i) => {
          const s = scores[i];
          if (s == null) return null;
          const [x, y] = pt(i, s);
          return <circle key={w.id} cx={x} cy={y} r="5" fill={w.color} stroke="#fff" strokeWidth="2" />;
        })}
        {worlds.map((w, i) => {
          const [x, y] = pt(i, 12.4);
          const anchor = Math.abs(x - CX) < 8 ? 'middle' : x > CX ? 'start' : 'end';
          return <text key={w.id} x={x} y={y + 5} textAnchor={anchor} fontSize="14" fontWeight="800" fill={w.color} fontFamily="Nunito,sans-serif">{w.short}</text>;
        })}
      </svg>
      <div className="bars">
        {worlds.map((w, i) => {
          const s = scores[i];
          return (
            <div className="bar" key={w.id}>
              <span>{w.short}</span>
              <span className="tr"><span className="fl" style={{ display: 'block', width: `${(s ?? 0) * 10}%`, background: w.color }} /></span>
              <b>{s == null ? '—' : s.toFixed(1)}</b>
            </div>
          );
        })}
      </div>
    </>
  );
}
