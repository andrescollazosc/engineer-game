import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type Dispatch, type ReactNode } from 'react';
import type { Explorable } from '../../../content';
import { shuffle, shuffledIndexes } from '../../../shared/shuffle';
import { useGame } from '../../progress/GameProvider';
import { diagStars } from '../../progress/rules';
import { createMachine, initialState, nextPiece, whereLabel, type MachineEvent, type MachineState } from '../machine';
import { Scene } from './Scene';
import './ExplorableWorld.css';

interface Props {
  world: Explorable;
  onClose(): void;
}

const PORTRAIT_BELOW = 640;

/** Mundo explorable a pantalla completa: el dibujo arriba y la guía abajo. */
export function ExplorableWorld({ world: x, onClose }: Props) {
  const game = useGame();
  const seen = game.progress.xw[x.id] ?? { found: [], diag: null, intro: false };
  const reduce = useMemo(() => createMachine(x), [x]);
  const [state, dispatch] = useReducer(reduce, initialState);
  const root = useRef<HTMLDivElement>(null);
  const [portrait, setPortrait] = useState(() => innerWidth < PORTRAIT_BELOW);
  const next = nextPiece(x, seen.found);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    dispatch({ type: 'open', seen });
    const before = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => setPortrait((root.current?.clientWidth ?? innerWidth) < PORTRAIT_BELOW)) : null;
    if (root.current) ro?.observe(root.current);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      ro?.disconnect();
      before?.focus?.();
    };
    // Solo al abrir: después la máquina lleva el estado.
  }, []);

  return (
    <div ref={root} className="explorable enter" role="dialog" aria-modal="true" aria-label={x.title} style={{ '--xbg': x.bg } as CSSProperties}>
      <div className="hwtop">
        <h2>{x.title}</h2>
        <span className="where">{whereLabel(x, state.mode, seen.found.length)}</span>
        <span className="hwbar" aria-hidden="true"><b style={{ width: `${(seen.found.length / x.order.length) * 100}%` }} /></span>
        <button className="btn ghost" onClick={onClose}>Volver al mapa</button>
      </div>
      <Scene world={x} portrait={portrait} state={state} found={seen.found} next={next}
        onPiece={piece => dispatch({ type: 'click', piece, seen })} />
      <div className="hwguide">
        <svg viewBox="-24 -44 48 80" aria-hidden="true">
          <ellipse cy="32" rx="18" ry="4" fill="#0005" /><rect x="-17" y="-6" width="34" height="30" rx="9" fill="#ff6a4d" />
          <rect x="-12" y="-30" width="24" height="22" rx="7" fill="#ff7b5f" /><rect x="-9" y="-26" width="18" height="12" rx="4" fill="#15303d" />
          <circle cx="-4" cy="-20" r="2.2" fill="#7ee8ff" /><circle cx="4" cy="-20" r="2.2" fill="#7ee8ff" />
          <path d="M0 -30V-38" stroke="#f6efe2" strokeWidth="2" /><circle cy="-40" r="3.5" fill="#ffd23f" />
        </svg>
        <div className="bubble" aria-live="polite">
          <div className="who">Guía</div>
          <GuideBubble world={x} state={state} next={next} dispatch={dispatch} onClose={onClose} />
        </div>
      </div>
    </div>
  );
}

interface BubbleProps {
  world: Explorable;
  state: MachineState;
  next: string | undefined;
  dispatch: Dispatch<MachineEvent>;
  onClose(): void;
}

function GuideBubble({ world: x, state, next, dispatch, onClose }: BubbleProps) {
  const game = useGame();
  const g = state.guide;

  switch (g.t) {
    case 'say': {
      const last = g.i === g.lines.length - 1;
      const onNext = () => {
        if (last && g.then.t === 'intro') game.explorableIntro(x.id);
        dispatch({ type: 'sayNext' });
      };
      return (
        <>
          <Line key={`${g.lines.join('|')}-${g.i}`} text={g.lines[g.i]!} />
          <div className="row">
            {g.i > 0 && <button className="btn ghost" onClick={() => dispatch({ type: 'sayBack' })}>Atrás</button>}
            <Focus key={`n-${g.i}-${g.lines.length}`} className="btn" onClick={onNext}>{last ? g.last : 'Siguiente'}</Focus>
            {g.lines.length > 1 && <span className="dots">{g.i + 1} de {g.lines.length}</span>}
          </div>
        </>
      );
    }
    case 'ask':
      return <Ask key={`${g.piece}-${g.k}`} world={x} state={state} dispatch={dispatch} />;
    case 'point':
      if (next) {
        return (
          <>
            <Line key={`point-${next}`} text={`Toca ${x.words.one} que brilla: ${x.pieces[next]!.name}.`} />
            <span className="dots">{x.words.one.startsWith('la ') ? 'Tócala' : 'Tócalo'} en el dibujo.</span>
          </>
        );
      }
      return (
        <>
          <Line key="point-all" text={`${x.words.the} siete ${x.words.unit} están ${x.words.on}. ¿Qué quieres hacer?`} />
          <div className="row">
            <Focus className="btn" onClick={() => dispatch({ type: 'startSim' })}>Verlos trabajar juntos</Focus>
            <button className="btn ghost" onClick={() => dispatch({ type: 'startDiag', cases: shuffle(x.faults) })}>{x.words.mode}</button>
          </div>
          <span className="dots">También puedes tocar cualquiera para repasarlo.</span>
        </>
      );
    case 'sim': {
      const step = x.sim[g.i]!;
      return (
        <>
          <Line key={`sim-${g.i}`} text={step.text} />
          <div className="row">
            {g.i > 0 && <button className="btn ghost" onClick={() => dispatch({ type: 'simBack' })}>Atrás</button>}
            <Focus key={`sim-n-${g.i}`} className="btn" onClick={() => dispatch({ type: 'simNext' })}>{g.i < x.sim.length - 1 ? 'Siguiente paso' : 'Terminar'}</Focus>
            <span className="dots">{g.i + 1} de {x.sim.length}</span>
          </div>
        </>
      );
    }
    case 'diagCase': {
      const d = state.diag!;
      return (
        <>
          <Line key={`case-${d.i}`} text={`${x.words.faults === 'averías' ? 'Avería' : 'Falla'} ${d.i + 1}: ${d.cases[d.i]!.text}`} />
          <span className="dots">Toca en el dibujo la parte responsable.</span>
        </>
      );
    }
    case 'diagPicked': {
      const d = state.diag!;
      const good = d.cases[d.i]!.piece, p = x.pieces[good]!, ok = g.picked === good;
      return (
        <div className="fbk" role="status">
          <b>{ok ? '¡Bien diagnosticado! ' : `Era ${p.name}. `}</b>{p.lines[p.lines.length - 1]}
          <div className="row">
            <Focus className="btn" onClick={() => {
              if (d.i + 1 >= d.cases.length) game.diagDone(x.id, d.ok);
              dispatch({ type: 'diagNext' });
            }}>{d.i < d.cases.length - 1 ? 'Siguiente' : 'Ver resultado'}</Focus>
          </div>
        </div>
      );
    }
    case 'diagEnd': {
      const stars = diagStars(g.ok);
      return (
        <>
          <Line key="diag-end" text={`Resolviste ${g.ok} de ${state.diag?.cases.length ?? 4} ${x.words.faults}. ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`} />
          <div className="row">
            <Focus className="btn" onClick={() => dispatch({ type: 'startDiag', cases: shuffle(x.faults) })}>Otra ronda</Focus>
            <button className="btn ghost" onClick={onClose}>Volver al mapa</button>
          </div>
        </>
      );
    }
  }
}

function Ask({ world: x, state, dispatch }: { world: Explorable; state: MachineState; dispatch: BubbleProps['dispatch'] }) {
  const game = useGame();
  const g = state.guide as Extract<MachineState['guide'], { t: 'ask' }>;
  const piece = x.pieces[g.piece]!;
  const q = piece.questions[g.k]!;
  const [order] = useState(() => shuffledIndexes(q.options.length));
  const total = piece.questions.length;
  const cls = (i: number) => (g.picked == null ? 'opt' : `opt ${i === q.answer ? 'ok' : i === g.picked ? 'no' : ''}`.trim());

  const onContinue = () => {
    const found = game.progress.xw[x.id]?.found ?? [];
    const last = g.k + 1 >= total;
    if (last) game.pieceFound(x.id, g.piece, g.correct);
    dispatch({ type: 'answerContinue', foundAfter: last && !found.includes(g.piece) ? found.length + 1 : found.length });
  };

  return (
    <>
      <Line text={q.question} />
      <div className="opts">
        {order.map((i, n) => (
          <button key={i} className={cls(i)} disabled={g.picked != null} autoFocus={n === 0} onClick={() => dispatch({ type: 'answer', option: i })}>
            {q.options[i]}
          </button>
        ))}
      </div>
      {total > 1 && <span className="dots">Pregunta {g.k + 1} de {total}</span>}
      {g.picked != null && (
        <div className="fbk" role="status">
          <b>{g.picked === q.answer ? '¡Exacto! ' : 'Casi. '}</b>{q.explanation}
          <div className="row"><Focus className="btn" onClick={onContinue}>Continuar</Focus></div>
        </div>
      )}
    </>
  );
}

function Line({ text }: { text: string }) {
  return <p className="say">{text}</p>;
}

/** Botón que toma el foco al aparecer, sin mover la página. */
function Focus({ className, onClick, children }: { className: string; onClick(): void; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <button ref={ref} className={className} onClick={onClick}>{children}</button>;
}
