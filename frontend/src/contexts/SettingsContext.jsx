import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosClient from '../services/axios';

export const SETTINGS_DEFAULTS = {
  school_name:         '',
  school_email:        '',
  school_phone:        '',
  school_address:      '',
  school_logo:         null,
  school_motto:        '',
  academic_year:       '',   // ← tsy fixe intsony, hofenoina avy amin'ny API
  t1_start:            '2025-09-01',
  t1_end:              '2025-11-30',
  t2_start:            '2025-12-01',
  t2_end:              '2026-02-28',
  t3_start:            '2026-03-01',
  t3_end:              '2026-06-30',
  default_max_score:   '20',
  passing_score:       '10',
  default_coefficient: '1',
  theme:               'light',
  language:            'fr',
};

const SettingsContext = createContext({
  settings:        SETTINGS_DEFAULTS,
  activeYear:      null,
  loading:         true,
  refreshSettings: () => {},
});

export function SettingsProvider({ children }) {
  const [settings,   setSettings]   = useState(SETTINGS_DEFAULTS);
  const [activeYear, setActiveYear] = useState(null);
  const [loading,    setLoading]    = useState(true);

  const applyTheme = (theme) => {
    if (theme) document.documentElement.setAttribute('data-theme', theme);
  };

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      // ── Fetch roa miaraka ────────────────────────────────────────────────────
      const [settingsRes, yearRes] = await Promise.allSettled([
        axiosClient.get('/settings'),
        axiosClient.get('/academic-years/current/active'),
      ]);

      // Settings
      let flat = { ...SETTINGS_DEFAULTS };
      if (settingsRes.status === 'fulfilled') {
        flat = { ...flat, ...(settingsRes.value.data.flat ?? {}) };
        applyTheme(flat.theme);
      }

      // ✅ Active year — override academic_year string
      let year = null;
      if (yearRes.status === 'fulfilled' && yearRes.value.data?.name) {
        year = yearRes.value.data;
        // ✅ Override ny academic_year string amin'ny active year marina
        flat.academic_year = year.name;
      }

      setSettings(flat);
      setActiveYear(year);

    } catch (e) {
      console.error('SettingsContext fetch error:', e);
      setSettings(SETTINGS_DEFAULTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, activeYear, loading, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}

export default SettingsContext;