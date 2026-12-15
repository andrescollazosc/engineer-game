import { useGame } from '../../features/progress/GameProvider';
import { streak } from '../../features/progress/days';
import { level, levelProgress } from '../../features/progress/rules';
import './Header.css';

export function Header({ onProfiles }: { onProfiles(): void }) {
  const { me, progress } = useGame();
  const days = streak(progress.days, new Date());
  return (
    <header className="topbar">
      <div className="brand"><i />Ruta del Product Engineer</div>
      <div className="stats">
        <button className="pill pbtn" onClick={onProfiles} aria-label={`Perfil: ${me.name}. Cambiar de perfil`}>{me.av} {me.name}</button>
        <span className="pill">Nivel {level(progress.xp)}</span>
        <span className="pill">
          <span>{progress.xp} XP</span>
          <span className="xpbar"><b style={{ width: `${levelProgress(progress.xp) * 100}%` }} /></span>
        </span>
        <span className="pill">Racha: {days} {days === 1 ? 'día' : 'días'}</span>
      </div>
    </header>
  );
}
