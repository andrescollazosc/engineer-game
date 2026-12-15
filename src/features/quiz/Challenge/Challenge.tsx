import { useState } from 'react';
import type { Challenge as ChallengeData } from '../../../content';
import { shuffledIndexes } from '../../../shared/shuffle';
import { Feedback } from './Feedback';
import '../quiz.css';

interface Props {
  challenge: ChallengeData;
  /** Se llama cuando la persona pulsa Continuar, con si acertó. */
  onDone(ok: boolean): void;
  nextLabel?: string;
}

/** Un reto de cualquier tipo. Monta uno nuevo con `key` distinta para cada reto. */
export function Challenge({ challenge, onDone, nextLabel }: Props) {
  switch (challenge.type) {
    case 'mc':
    case 'bug':
      return <SingleChoice challenge={challenge} onDone={onDone} nextLabel={nextLabel} />;
    case 'multi':
      return <MultiChoice challenge={challenge} onDone={onDone} nextLabel={nextLabel} />;
    case 'order':
      return <Order challenge={challenge} onDone={onDone} nextLabel={nextLabel} />;
    case 'match':
      return <Match challenge={challenge} onDone={onDone} nextLabel={nextLabel} />;
  }
}

type Of<T extends ChallengeData['type']> = Extract<ChallengeData, { type: T }>;
interface PartProps<T extends ChallengeData['type']> extends Omit<Props, 'challenge'> {
  challenge: Of<T>;
}

function SingleChoice({ challenge: c, onDone, nextLabel }: PartProps<'mc' | 'bug'>) {
  const isBug = c.type === 'bug';
  // En «encuentra el error» el orden es el del código; en el resto se baraja.
  const [order] = useState(() => (isBug ? c.options.map((_, i) => i) : shuffledIndexes(c.options.length)));
  const [picked, setPicked] = useState<number | null>(null);
  const ok = picked === c.answer;
  const cls = (i: number) => (picked == null ? '' : i === c.answer ? 'ok' : i === picked ? 'no' : '');
  return (
    <>
      <div className={isBug ? 'code' : 'opts'}>
        {order.map(i => (
          <button key={i} className={`${isBug ? '' : 'opt'} ${cls(i)}`.trim()} disabled={picked != null} onClick={() => setPicked(i)}>
            {c.options[i]}
          </button>
        ))}
      </div>
      {picked != null && <Feedback ok={ok} text={c.explanation} label={nextLabel} onNext={() => onDone(ok)} />}
    </>
  );
}

function MultiChoice({ challenge: c, onDone, nextLabel }: PartProps<'multi'>) {
  const [order] = useState(() => shuffledIndexes(c.options.length));
  const [pick, setPick] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const ok = pick.length === c.answers.length && c.answers.every(i => pick.includes(i));
  const toggle = (i: number) => setPick(p => (p.includes(i) ? p.filter(x => x !== i) : [...p, i]));
  const cls = (i: number) => (!checked ? '' : c.answers.includes(i) ? 'ok' : pick.includes(i) ? 'no' : '');
  return (
    <>
      <div className="opts">
        {order.map(i => (
          <button key={i} className={`opt ${cls(i)}`.trim()} aria-pressed={pick.includes(i)} disabled={checked} onClick={() => toggle(i)}>
            {c.options[i]}
          </button>
        ))}
      </div>
      {checked ? (
        <Feedback ok={ok} text={c.explanation} label={nextLabel} onNext={() => onDone(ok)} />
      ) : (
        <div className="row"><button className="btn" onClick={() => setChecked(true)}>Comprobar</button></div>
      )}
    </>
  );
}

function Order({ challenge: c, onDone, nextLabel }: PartProps<'order'>) {
  const [pool] = useState(() => shuffledIndexes(c.options.length));
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const ok = picked.every((p, k) => p === k);
  if (checked) {
    return (
      <>
        <div className="picked">
          {c.options.map((t, k) => (
            <div key={k} className={`opt ${picked[k] === k ? 'ok' : 'no'}`}>{k + 1}. {t}</div>
          ))}
        </div>
        <Feedback ok={ok} text={(ok ? '' : 'Este es el orden correcto. ') + c.explanation} label={nextLabel} onNext={() => onDone(ok)} />
      </>
    );
  }
  return (
    <>
      <div className="opts">
        {pool.filter(i => !picked.includes(i)).map(i => (
          <button key={i} className="opt" onClick={() => setPicked(p => [...p, i])}>{c.options[i]}</button>
        ))}
      </div>
      <div className="picked" aria-label="Tu orden">
        {picked.map((i, k) => (
          <button key={i} className="opt" aria-pressed="true" onClick={() => setPicked(p => p.filter((_, j) => j !== k))}>
            {k + 1}. {c.options[i]}
          </button>
        ))}
      </div>
      <div className="row">
        <button className="btn" disabled={picked.length !== pool.length} onClick={() => setChecked(true)}>Comprobar</button>
        <button className="btn ghost" onClick={() => setPicked([])}>Reiniciar</button>
      </div>
    </>
  );
}

function Match({ challenge: c, onDone, nextLabel }: PartProps<'match'>) {
  const [order] = useState(() => shuffledIndexes(c.items.length));
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const good = (i: number) => answers[i] === c.items[i]![1];
  const ok = c.items.every((_, i) => good(i));
  return (
    <>
      <div className="opts">
        {order.map(i => (
          <div key={i} className={`mrow ${checked ? (good(i) ? 'ok' : 'no') : ''}`.trim()} role="group" aria-label={c.items[i]![0]}>
            <p>{c.items[i]![0]}</p>
            <div className="seg">
              {c.categories.map((cat, k) => (
                <button
                  key={k}
                  aria-pressed={answers[i] === k}
                  disabled={checked}
                  style={checked && k === c.items[i]![1] ? { borderColor: 'var(--ok)' } : undefined}
                  onClick={() => setAnswers(a => ({ ...a, [i]: k }))}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {checked ? (
        <Feedback ok={ok} text={c.explanation} label={nextLabel} onNext={() => onDone(ok)} />
      ) : (
        <div className="row">
          <button className="btn" disabled={Object.keys(answers).length !== c.items.length} onClick={() => setChecked(true)}>Comprobar</button>
        </div>
      )}
    </>
  );
}
