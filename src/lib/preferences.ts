import { supabase, isSupabaseConfigured } from './supabase';

export interface Preferences {
  displayName: string;
  email: string;
  theme: 'dark' | 'light';
  notifyAnalysis: boolean;
  notifyCompliance: boolean;
  notifyWeekly: boolean;
  autoDeleteDocs: boolean;
}

const DEFAULTS: Preferences = {
  displayName: 'Legal Professional',
  email: '',
  theme: 'dark',
  notifyAnalysis: true,
  notifyCompliance: true,
  notifyWeekly: false,
  autoDeleteDocs: false,
};

const KEY = 'app_preferences';
const LS_KEY = 'legalmind_preferences';

function loadLocal(): Preferences | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Preferences>) } : null;
  } catch {
    return null;
  }
}

import { useCallback, useEffect, useState } from 'react';

export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(() => (isSupabaseConfigured ? DEFAULTS : loadLocal() ?? DEFAULTS));
  const [loaded, setLoaded] = useState(!isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from('settings').select('value').eq('key', KEY).maybeSingle();
      if (!cancelled && data?.value) setPrefs({ ...DEFAULTS, ...(data.value as Partial<Preferences>) });
      if (!cancelled) setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(async (next: Preferences) => {
    setPrefs(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('settings').upsert({ key: KEY, value: next, updated_at: new Date().toISOString() });
    } else {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    }
  }, []);

  const reset = useCallback(async () => {
    setPrefs(DEFAULTS);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('settings').delete().eq('key', KEY);
    } else {
      localStorage.removeItem(LS_KEY);
    }
  }, []);

  return { prefs, save, reset, loaded };
}
