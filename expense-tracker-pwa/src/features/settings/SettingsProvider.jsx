import { useCallback, useEffect, useState } from 'react';
import { readSettings, saveSettings } from './settingsStorage';
import { SettingsContext } from './useSettings';

/** @param {boolean} darkModeEnabled */
function applyTheme(darkModeEnabled) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = darkModeEnabled ? 'dark' : 'light';
  }
}

/** @param {{ children: import('react').ReactNode }} props */
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    const initial = readSettings();
    applyTheme(initial.darkModeEnabled);
    return initial;
  });

  useEffect(() => {
    applyTheme(settings.darkModeEnabled);
  }, [settings.darkModeEnabled]);

  const setNotificationsEnabled = useCallback(
    /** @param {boolean} enabled */
    (enabled) => {
      setSettings((current) => {
        const next = { ...current, notificationsEnabled: enabled };
        saveSettings(next);
        return next;
      });
    },
    [],
  );

  const setDarkModeEnabled = useCallback(
    /** @param {boolean} enabled */
    (enabled) => {
      setSettings((current) => {
        const next = { ...current, darkModeEnabled: enabled };
        saveSettings(next);
        return next;
      });
    },
    [],
  );

  return (
    <SettingsContext.Provider value={{ settings, setNotificationsEnabled, setDarkModeEnabled }}>
      {children}
    </SettingsContext.Provider>
  );
}
