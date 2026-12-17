import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type Dispatch, type ReactNode } from 'react';
import type { Explorable } from '../../../content';
import { shuffle, shuffledIndexes } from '../../../shared/shuffle';
import { useGame } from '../../progress/GameProvider';
import { BAND_TEXT, PIECE_ROUND, diagStars, pieceBand, pieceMissing } from '../../progress/rules';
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
      <Scene world={x} portrait={portrait} state={state} found={seen.found} best={seen.best ?? {}} next={next}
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
            {last && g.retry && (game.progress.xw[x.id]?.best?.[g.retry] ?? 0) < PIECE_ROUND && (
              <button className="btn ghost" onClick={() => dispatch({ type: 'retry', piece: g.retry!, review: false })}>Mejorar puntaje</button>
            )}
            {g.lines.length > 1 && <span className="dots">{g.i + 1} de {g.lines.length}</span>}
          </div>
        </>
      );
    }
    case 'ask':
      return <Ask key={`${g.piece}-${g.k}`} world={x} state={state} dispatch={dispatch} />;
    case 'result':
      return <Result key={`result-${g.piece}`} world={x} result={g} dispatch={dispatch} />;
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
  const q = g.questions[g.k]!;
  const [order] = useState(() => shuffledIndexes(q.options.length));
  const total = g.questions.length;
  const cls = (i: number) => (g.picked == null ? 'opt' : `opt ${i === q.answer ? 'ok' : i === g.picked ? 'no' : ''}`.trim());

  const onContinue = () => {
    if (g.k + 1 >= total) game.pieceScored(x.id, g.piece, g.correct, total);
    dispatch({ type: 'answerContinue' });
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

function Result({ world: x, result: r, dispatch }: { world: Explorable; result: Extract<MachineState['guide'], { t: 'result' }>; dispatch: BubbleProps['dispatch'] }) {
  const game = useGame();
  const band = pieceBand(r.correct, r.total);
  const found = game.progress.xw[x.id]?.found.length ?? 0;
  const tally = `Acertaste ${r.correct} de ${r.total}.`;
  const missing = pieceMissing(r.correct, r.total);
  const message = {
    green: `${tally} Pieza dominada.`,
    yellow: `${tally} Aprobaste y la pieza se enciende. Si quieres el verde, vuelve a intentarlo.`,
    orange: `${tally} ${missing === 1 ? 'Te falta 1 acierto' : `Te faltan ${missing} aciertos`} para aprobar: repasa la pieza y vuelve a intentarlo.`,
    red: `${tally} Vuelve a leer la pieza con calma antes de repetir.`,
  }[band];
  const next = () => dispatch({ type: 'resultNext', foundAfter: found });

  return (
    <div className="result" role="status">
      <div className="score">
        <b>{Math.round((r.correct / r.total) * 100)} %</b>
        <span className={`band ${band}`}>{BAND_TEXT[band].long}</span>
      </div>
      <div className="hits" aria-hidden="true">
        {Array.from({ length: r.total }, (_, i) => <i key={i} className={i < r.correct ? 'on' : ''} />)}
      </div>
      <p className="say">{message}</p>
      <div className="row">
        {r.passed ? (
          <>
            <Focus className="btn" onClick={next}>{found === x.order.length ? 'Continuar' : 'Siguiente pieza'}</Focus>
            {r.correct < r.total && <button className="btn ghost" onClick={() => dispatch({ type: 'retry', piece: r.piece, review: false })}>Mejorar puntaje</button>}
          </>
        ) : (
          <>
            <Focus className="btn" onClick={() => dispatch({ type: 'retry', piece: r.piece, review: true })}>Repasar y repetir</Focus>
            <button className="btn ghost" onClick={next}>Ahora no</button>
          </>
        )}
      </div>
    </div>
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
