import { useEffect, useRef, type ReactNode } from 'react';
import './Modal.css';

interface Props {
  label: string;
  onClose(): void;
  children: ReactNode;
}

/** Hoja modal: Escape y el fondo cierran, y el foco vuelve a donde estaba al abrir. */
export function Modal({ label, onClose, children }: Props) {
  const sheet = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (!sheet.current?.contains(document.activeElement)) {
      sheet.current?.querySelector<HTMLElement>('input, button:not([disabled]):not(.x), textarea')?.focus();
    }
  });

  return (
    <div className="modal" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} ref={sheet}>
        <button className="x" onClick={onClose} aria-label="Cerrar">×</button>
        {children}
      </div>
    </div>
  );
}

/** Barra de avance, subtítulo y título de cada paso dentro de un modal. */
export function Step({ kick, pct, title, children }: { kick: string; pct: number; title: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="prog"><b style={{ width: `${pct}%` }} /></div>
      <div className="kick">{kick}</div>
      <h3>{title}</h3>
      {children}
    </>
  );
}
