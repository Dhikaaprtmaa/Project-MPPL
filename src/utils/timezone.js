// src/utils/timezone.js

export const JAKARTA_TZ = 'Asia/Jakarta';

export function getZonedParts(date = new Date(), timeZone = JAKARTA_TZ) {
  const dtf = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = dtf.formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    weekday: map.weekday,
  };
}

export function zonedWeekdayIndexSun0(date = new Date(), timeZone = JAKARTA_TZ) {
  const { weekday } = getZonedParts(date, timeZone);
  const idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekday);
  return idx >= 0 ? idx : 0;
}

export function zonedWeekdayIndexMon0(date = new Date(), timeZone = JAKARTA_TZ) {
  const sun0 = zonedWeekdayIndexSun0(date, timeZone);
  return (sun0 + 6) % 7;
}
