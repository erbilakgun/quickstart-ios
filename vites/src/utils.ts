import type { ExamResult, StudyLog } from './types';
import { GEARS } from './data/emojis';

export const today = () => toISO(new Date());

export function toISO(d: Date) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export const fmtDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

export const fmtShort = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

export const dayName = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'short' });

export function minutesBetween(logs: StudyLog[], from: string, to: string) {
  return logs.filter((l) => l.date >= from && l.date <= to).reduce((s, l) => s + l.minutes, 0);
}

export function streak(logs: StudyLog[]) {
  const days = new Set(logs.map((l) => l.date));
  let d = today();
  if (!days.has(d)) d = addDays(d, -1);
  let n = 0;
  while (days.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function gearFor(weeklyMin: number) {
  return [...GEARS].reverse().find((g) => weeklyMin >= g.min) ?? GEARS[0];
}

export function net(r: ExamResult, penalty: number) {
  return penalty ? r.correct - r.wrong / penalty : r.correct;
}

export const totalNet = (rs: ExamResult[], penalty: number) =>
  Math.round(rs.reduce((s, r) => s + net(r, penalty), 0) * 100) / 100;

export const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60 ? (m % 60) + ' dk' : ''}` : `${m} dk`);

export function schoolYearOf(iso: string) {
  const d = new Date(iso + 'T12:00:00');
  const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}-${y + 1}`;
}
