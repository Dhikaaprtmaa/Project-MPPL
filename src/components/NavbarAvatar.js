// src/components/NavbarAvatar.js
import React, { useEffect, useMemo, useState } from 'react';
import { getInitials } from '../utils/initials';

const CACHE_KEY = 'meCache:v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit

const readCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.savedAt !== 'number') return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return parsed.user || null;
  } catch {
    return null;
  }
};

const writeCache = (user) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), user }));
  } catch {
    // ignore
  }
};

export default function NavbarAvatar({ className, apiBaseUrl, title }) {
  const [me, setMe] = useState(() => readCache());

  const initials = useMemo(() => getInitials(me?.name), [me]);

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setMe(null);
      return;
    }

    // jika cache ada dan masih valid, nggak perlu fetch.
    if (me) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return;
        if (cancelled) return;
        setMe(data.user || null);
        writeCache(data.user || null);
      } catch {
        // ignore
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apiBaseUrl, me]);

  return (
    <div className={className} title={title}>
      {me ? initials : 'U'}
    </div>
  );
}
