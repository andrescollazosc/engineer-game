interface Props {
  ok: boolean;
  text: string;
  label?: string;
  onNext(): void;
}

export function Feedback({ ok, text, label = 'Continuar', onNext }: Props) {
  return (
    <div className={`fb ${ok ? 'ok' : 'no'}`} role="status">
      <strong>{ok ? '¡Bien!' : 'No exactamente'}</strong>
      {text}
      <div className="row">
        <button className="btn" onClick={onNext} autoFocus>{label}</button>
      </div>
    </div>
  );
}
