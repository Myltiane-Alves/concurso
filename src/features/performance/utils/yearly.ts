import { dateToISO, toLocalISO } from "@/lib/dates";
import { percent } from "@/features/questions/utils/percent";

export const MIN_YEAR = 2000;

export const isValidYear = (value: string) => /^\d{4}$/.test(value) && Number(value) >= MIN_YEAR;

export type YearSummary = {
  year: number;
  seconds: number;
  studiedDays: number;
  questions: number;
  correct: number;
  percent: number;
};

/** Resumo de cada ano, do primeiro ano com dados até o ano atual (anos sem registro ficam zerados). */
export function buildYearsOverview(
  sessions: { endedAt: Date | null; totalSeconds: number | null }[],
  records: { date: Date; total: number; correct: number }[],
  thisYear: number
): YearSummary[] {
  const seconds = new Map<number, number>();
  const days = new Map<number, Set<string>>();
  const questions = new Map<number, number>();
  const correct = new Map<number, number>();

  for (const s of sessions) {
    if (!s.endedAt) continue;
    const day = toLocalISO(s.endedAt);
    const year = Number(day.slice(0, 4));
    const secs = s.totalSeconds ?? 0;
    seconds.set(year, (seconds.get(year) ?? 0) + secs);
    if (secs > 0) days.set(year, (days.get(year) ?? new Set()).add(day));
  }

  for (const r of records) {
    const year = Number(dateToISO(r.date).slice(0, 4));
    questions.set(year, (questions.get(year) ?? 0) + r.total);
    correct.set(year, (correct.get(year) ?? 0) + r.correct);
  }

  const withData = [...seconds.keys(), ...questions.keys()].filter((y) => y >= MIN_YEAR && y <= thisYear);
  const first = withData.length > 0 ? Math.min(...withData) : thisYear;

  return Array.from({ length: thisYear - first + 1 }, (_, i) => {
    const year = first + i;
    const q = questions.get(year) ?? 0;
    const c = correct.get(year) ?? 0;
    return {
      year,
      seconds: seconds.get(year) ?? 0,
      studiedDays: days.get(year)?.size ?? 0,
      questions: q,
      correct: c,
      percent: percent(c, q),
    };
  });
}
