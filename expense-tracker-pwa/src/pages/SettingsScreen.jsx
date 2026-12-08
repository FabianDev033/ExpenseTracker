import { useSettings } from '../features/settings/useSettings';
import '../styles/settings.css';

export default function SettingsScreen() {
  const { settings, setNotificationsEnabled, setDarkModeEnabled } = useSettings();

  return (
    <section className="settings-screen" aria-labelledby="settings-title">
      <header>
        <h2 id="settings-title">Preferencias</h2>
      </header>

      <div className="settings-card">
        <div className="settings-row">
          <div className="settings-info">
            <label htmlFor="setting-notifications">Notificaciones</label>
            <p className="muted">
              {settings.notificationsEnabled
                ? 'Activadas · preferencia guardada en este dispositivo.'
                : 'Desactivadas · activalas para recordar esta preferencia.'}
            </p>
          </div>
          <input
            id="setting-notifications"
            className="switch-input"
            type="checkbox"
            role="switch"
            checked={settings.notificationsEnabled}
            onChange={(event) => setNotificationsEnabled(event.target.checked)}
          />
        </div>

        <div className="settings-row">
          <div className="settings-info">
            <label htmlFor="setting-dark-mode">Modo oscuro</label>
            <p className="muted">
              {settings.darkModeEnabled
                ? 'Tema oscuro activado en la PWA.'
                : 'Tema claro activado en la PWA.'}
            </p>
          </div>
          <input
            id="setting-dark-mode"
            className="switch-input"
            type="checkbox"
            role="switch"
            checked={settings.darkModeEnabled}
            onChange={(event) => setDarkModeEnabled(event.target.checked)}
          />
        </div>
      </div>

      <p className="muted settings-note">
        Tus preferencias se guardan automáticamente en el almacenamiento local del navegador y se
        mantienen al recargar o volver a abrir la app.
      </p>
    </section>
  );
}
