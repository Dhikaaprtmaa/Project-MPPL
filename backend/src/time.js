// backend/src/time.js
// Small helpers to interpret dates in a specific IANA timezone without extra deps.

const JAKARTA_TZ = 'Asia/Jakarta';

function getZonedParts(date, timeZone = JAKARTA_TZ) {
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
    weekday: map.weekday, // Sun..Sat
  };
}

function weekdayToIndex(weekday) {
  // Intl short weekday for en-CA is Sun, Mon, Tue, Wed, Thu, Fri, Sat
  const idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekday);
  return idx >= 0 ? idx : 0;
}

function zonedDayIndex(date, timeZone = JAKARTA_TZ) {
  const p = getZonedParts(date, timeZone);
  return weekdayToIndex(p.weekday);
}

function zonedWeekStartUtc(date, timeZone = JAKARTA_TZ) {
  // Return a Date in UTC representing 00:00:00 at the start of the week in `timeZone`.
  // Week starts on Monday for "minggu ini" in Indonesia context.
  const p = getZonedParts(date, timeZone);
  const todayIdx = weekdayToIndex(p.weekday); // 0=Sun..6=Sat
  const mondayIdx = 1;
  const diffDays = (todayIdx - mondayIdx + 7) % 7;

  // Construct 00:00 local for that calendar date in tz, then convert to UTC.
  // We do this by first creating a UTC date at the same Y-M-D 00:00, then subtract
  // the timezone offset at that moment using another Intl pass.
  const y = p.year;
  const m = p.month;
  const d = p.day - diffDays;

  // JS Date will normalize overflow days/month; create the UTC candidate first.
  const utcCandidate = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));

  // Find what the timezone thinks the wall-clock time is for this UTC candidate.
  // Then adjust so that the wall-clock becomes 00:00 in the given tz.
  const w = getZonedParts(utcCandidate, timeZone);
  const asWallClockUtc = new Date(Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second));

  const offsetMs = asWallClockUtc.getTime() - utcCandidate.getTime();
  return new Date(utcCandidate.getTime() - offsetMs);
}

export { JAKARTA_TZ, getZonedParts, zonedDayIndex, zonedWeekStartUtc };
