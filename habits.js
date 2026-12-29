// Streak counting. Days are local dates, like 2026-12-29. A week starts on Sunday.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shift = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d); };
export const sunday = k => shift(k, -new Date(k + 'T12:00').getDay());
const inWeek = (log, s) => { let n = 0; for (let i = 0; i < 7; i++) if (log[shift(s, i)]) n++; return n; };
export function streak(log = {}, times = 7, now = dayKey()) {
  let n = 0; const week = inWeek(log, sunday(now)), today = !!log[now];
  if (times >= 7) { let k = today ? now : shift(now, -1); while (log[k]) { n++; k = shift(k, -1); } return { n, unit: 'day', today, week }; } // today still open does not break it
  let s = sunday(now); if (week >= times) n = 1; s = shift(s, -7);
  while (inWeek(log, s) >= times) { n++; s = shift(s, -7); }
  return { n, unit: 'week', today, week };
}
export const streakText = (s, times) => s.n ? `${s.n} ${s.unit} streak` : times < 7 && s.week ? `${s.week} of ${times} this week` : '';
export const everyText = n => n >= 7 ? 'Every day' : n === 1 ? 'Once a week' : `${n} times a week`;
