import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { publicApi } from '../lib/services.js';

const SiteContext = createContext(null);

const SITE_NAME = 'Designed By Huzaifa';
const SITE_LOGO = '/assets/logo.png?v=2';
const PROFILE_CACHE_KEY = 'designedbyhuzaifa:public-profile:v1';

function readCachedProfile() {
  try {
    const value = localStorage.getItem(PROFILE_CACHE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function updateBrowserIdentity() {
  document.title = `${SITE_NAME} | Graphic Designer`;

  let favicon = document.getElementById('site-favicon');

  if (!favicon) {
    favicon = document.createElement('link');
    favicon.id = 'site-favicon';
    favicon.rel = 'icon';
    document.head.appendChild(favicon);
  }

  document
    .querySelectorAll('link[rel~="icon"]:not(#site-favicon)')
    .forEach((icon) => icon.remove());

  favicon.rel = 'icon';
  favicon.type = 'image/png';
  favicon.href = SITE_LOGO;
}

export function SiteProvider({ children }) {
  const [profile, setProfile] = useState(readCachedProfile);
  const [loading, setLoading] = useState(() => !readCachedProfile());
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const data = await publicApi.profile();
      setProfile(data);
      setError('');
      try {
        localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(data));
      } catch {
        // Storage can be unavailable or full; the live response still works.
      }
    } catch (err) {
      if (!readCachedProfile()) {
        setError(err.message || 'Could not load the portfolio content.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    updateBrowserIdentity();
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ profile, loading, error, refresh }),
    [profile, loading, error, refresh]
  );

  return (
    <SiteContext.Provider value={value}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext);
