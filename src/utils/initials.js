// src/utils/initials.js

export const getInitials = (name) => {
  const clean = String(name || '').trim();
  if (!clean) return 'U';

  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  const first = parts[0][0] || '';
  const last = parts[parts.length - 1][0] || '';
  const initials = `${first}${last}`.toUpperCase();
  return initials || 'U';
};
