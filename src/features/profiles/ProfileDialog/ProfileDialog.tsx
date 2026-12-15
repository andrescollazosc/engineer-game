import { useRef, useState, type KeyboardEvent } from 'react';
import { Modal } from '../../../shared/Modal/Modal';
import { dayKey } from '../../progress/days';
import { useGame } from '../../progress/GameProvider';
import { AVATARS, cleanName, FIRST_PROFILE, storedXp } from '../../progress/storage';
import { download, exportFile, readImport, type ImportedFile } from '../../progress/transfer';
import './ProfileDialog.css';

/**
 * Enter en un campo envía el formulario. Se cancela el evento porque, si el foco salta a otro botón
 * al enviar, el mismo Enter lo pulsaría (así se volvía al perfil anterior al crear uno nuevo).
 */
function onEnter(e: KeyboardEvent<HTMLInputElement>, action: () => void) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  action();
}

function AvatarPicker({ value, onChange }: { value: string; onChange(av: string): void }) {
  return (
    <div className="avs" role="group" aria-label="Avatar">
      {AVATARS.map(a => (
        <button key={a} type="button" className="avb" aria-pressed={a === value} onClick={() => onChange(a)}>{a}</button>
      ))}
    </div>
  );
}

/** Primera visita: nombre y avatar del perfil que ya existe. */
export function WelcomeDialog({ onClose }: { onClose(): void }) {
  const game = useGame();
  const [name, setName] = useState('');
  const [av, setAv] = useState<string>(AVATARS[0]);
  const go = () => {
    game.updateProfile(name, av);
    onClose();
  };
  return (
    <Modal label="¿Quién juega?" onClose={onClose}>
      <h2>¿Quién juega?</h2>
      <p className="small">Ponle nombre a tu perfil para guardar tu progreso. Se guarda solo en este navegador.</p>
      <div className="pform">
        <label>Tu nombre <input maxLength={24} autoComplete="off" placeholder="Por ejemplo, Sam" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => onEnter(e, go)} /></label>
        <AvatarPicker value={av} onChange={setAv} />
      </div>
      <div className="row">
        <button className="btn" onClick={go}>Empezar</button>
        <button className="btn ghost" onClick={onClose}>Jugar sin nombre</button>
      </div>
    </Modal>
  );
}

type Form = { kind: 'none' } | { kind: 'new' } | { kind: 'edit' } | { kind: 'import'; file: ImportedFile };

export function ProfileDialog({ onClose }: { onClose(): void }) {
  const game = useGame();
  const { me, profiles, progress } = game;
  const [form, setForm] = useState<Form>({ kind: 'none' });
  const [msg, setMsg] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const done = (text: string) => {
    setForm({ kind: 'none' });
    setMsg(text);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      return done('No pude leer el archivo.');
    }
    const imported = readImport(text);
    if (!imported) return done('Ese archivo no es un progreso de este juego.');
    setForm({ kind: 'import', file: imported });
  };

  return (
    <Modal label="Perfiles" onClose={onClose}>
      <h2>Perfiles</h2>
      <p className="small">Cada perfil guarda su propio progreso en este navegador. Toca uno para jugar con él.</p>
      <div className="plist">
        {profiles.list.map(p => {
          const on = p.id === me.id;
          const xp = on ? progress.xp : storedXp(p.id);
          return (
            <button
              key={p.id}
              className={`prow${on ? ' on' : ''}`}
              aria-current={on}
              aria-label={`${p.name}, ${xp} XP${on ? ', jugando ahora' : ''}`}
              onClick={() => { if (!on) { game.switchProfile(p.id); done(`Ahora juega ${p.name}.`); } }}
            >
              <span className="av" aria-hidden="true">{p.av}</span>
              <span><b>{p.name}</b><small>{xp} XP{on ? ' · jugando ahora' : ''}</small></span>
            </button>
          );
        })}
      </div>
      <div className="row">
        <button className="btn" onClick={() => setForm({ kind: 'new' })}>Nuevo perfil</button>
        <button className="btn ghost" onClick={() => setForm({ kind: 'edit' })}>Editar {me.name}</button>
      </div>

      {form.kind === 'new' && (
        <ProfileForm
          key="new"
          initialName=""
          initialAv={AVATARS[profiles.list.length % AVATARS.length]!}
          submitLabel="Crear y jugar"
          requireName
          onSubmit={(name, av) => { game.createProfile(name, av); done(`Perfil creado. Ahora juega ${cleanName(name)}.`); }}
          onCancel={() => setForm({ kind: 'none' })}
        />
      )}
      {form.kind === 'edit' && (
        <ProfileForm
          key={`edit-${me.id}`}
          initialName={me.name}
          initialAv={me.av}
          submitLabel="Guardar"
          onSubmit={(name, av) => { game.updateProfile(name, av); done('Cambios guardados.'); }}
          onCancel={() => setForm({ kind: 'none' })}
          onDelete={me.id === FIRST_PROFILE ? undefined : () => {
            const gone = me.name;
            const next = profiles.list.find(p => p.id !== me.id)!;
            game.deleteProfile();
            done(`Borraste el perfil ${gone}. Ahora juega ${next.name}.`);
          }}
        />
      )}
      {form.kind === 'import' && (
        <div className="pform">
          <b>¿Reemplazar el progreso de {me.name} ({progress.xp} XP) por el del archivo ({form.file.name}, {form.file.progress.xp} XP)?</b>
          <div className="row">
            <button className="btn" autoFocus onClick={() => { game.importProgress(form.file.progress); done(`Progreso importado: ${form.file.progress.xp} XP.`); }}>Sí, reemplazar</button>
            <button className="btn ghost" onClick={() => setForm({ kind: 'none' })}>Cancelar</button>
          </div>
        </div>
      )}

      <div className="psec">
        <h3>Llevar tu progreso a otro lado</h3>
        <p className="small">Exporta un archivo con el progreso de {me.name} e impórtalo en otro navegador o computador.</p>
        <div className="row">
          <button className="btn ghost" onClick={() => {
            const { filename, text } = exportFile(me, progress, dayKey(new Date()));
            download(filename, text);
            setMsg(`Listo: se descargó el archivo con el progreso de ${me.name}.`);
          }}>Exportar progreso</button>
          <button className="btn ghost" onClick={() => fileInput.current?.click()}>Importar progreso</button>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden aria-label="Archivo de progreso" onChange={e => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
      </div>
      <p className="small" role="status">{msg}</p>
    </Modal>
  );
}

interface FormProps {
  initialName: string;
  initialAv: string;
  submitLabel: string;
  requireName?: boolean;
  onSubmit(name: string, av: string): void;
  onCancel(): void;
  onDelete?(): void;
}

function ProfileForm({ initialName, initialAv, submitLabel, requireName, onSubmit, onCancel, onDelete }: FormProps) {
  const [name, setName] = useState(initialName);
  const [av, setAv] = useState(initialAv);
  const [sure, setSure] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const submit = () => {
    if (requireName && !cleanName(name)) return input.current?.focus();
    onSubmit(name, av);
  };
  return (
    <div className="pform">
      <label>Nombre <input ref={input} autoFocus maxLength={24} autoComplete="off" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => onEnter(e, submit)} /></label>
      <AvatarPicker value={av} onChange={setAv} />
      <div className="row">
        <button className="btn" onClick={submit}>{submitLabel}</button>
        <button className="btn ghost" onClick={onCancel}>Cancelar</button>
        {onDelete && (
          <button className="btn ghost" onClick={() => (sure ? onDelete() : setSure(true))}>
            {sure ? 'Toca otra vez: se borra su progreso' : 'Borrar perfil'}
          </button>
        )}
      </div>
    </div>
  );
}
