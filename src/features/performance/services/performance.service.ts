import { addDays, toLocalISO, todayISO } from "@/lib/dates";
import { getStatsBetween } from "@/features/questions/services/question.service";
import * as repo from "../repositories/performance.repository";
import { aggregate } from "../utils/aggregate";
import type { HoursSource } from "../utils/source";
import { aggregateDaily } from "../utils/daily";
import { buildYearsOverview, isValidYear } from "../utils/yearly";
import { addMonths, buildYearOverview, isValidMonth, monthRange } from "../utils/monthly";

export const MAX_PERIOD_DAYS = 90;

export async function getPerformance(userId: string, periodDays: number, source: HoursSource = "all") {
  const today = todayISO();
  // Busca sempre a janela máxima: o período só filtra e a sequência usa o histórico.
  const sessions = await repo.listFinishedSince(userId, addDays(today, -(MAX_PERIOD_DAYS - 1)), undefined, source);
  return aggregate(sessions, addDays(today, -(periodDays - 1)), today, today);
}

export const listDifficulties = repo.listDifficulties;

/** Desempenho de um mês, comparado com o anterior, e resumo dos últimos 12 meses. */
export async function getMonthly(userId: string, monthParam?: string, source: HoursSource = "all") {
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const month = monthParam && isValidMonth(monthParam) && monthParam <= thisMonth ? monthParam : thisMonth;
  const prevMonth = addMonths(month, -1);

  const range = monthRange(month, today);
  const prevRange = monthRange(prevMonth, today);
  const overviewStart = `${addMonths(thisMonth, -11)}-01`;
  const fetchFrom = prevRange.start < overviewStart ? prevRange.start : overviewStart;

  const [sessions, records, questions, prevQuestions] = await Promise.all([
    repo.listFinishedSince(userId, fetchFrom, undefined, source),
    repo.listQuestionRecordsSince(userId, overviewStart),
    getStatsBetween(userId, range.start, range.end),
    getStatsBetween(userId, prevRange.start, prevRange.end),
  ]);

  const perf = aggregate(sessions, range.start, range.effectiveEnd, today);
  const prev = aggregate(sessions, prevRange.start, prevRange.end, today);

  return {
    month,
    thisMonth,
    prevMonth,
    nextMonth: month < thisMonth ? addMonths(month, 1) : null,
    perf,
    previous: { seconds: prev.totalSeconds, studiedDays: prev.studiedDays },
    questions,
    previousQuestions: { total: prevQuestions.total, percent: prevQuestions.percent },
    overview: buildYearOverview(sessions, records, thisMonth),
  };
}

/** Horas estudadas em cada dia do mês, com o detalhe por disciplina. */
export async function getDaily(userId: string, monthParam?: string, source: HoursSource = "all") {
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const month = monthParam && isValidMonth(monthParam) && monthParam <= thisMonth ? monthParam : thisMonth;
  const range = monthRange(month, today);

  const sessions = await repo.listFinishedSince(userId, range.start, range.effectiveEnd, source);
  const days = aggregateDaily(sessions, range.start, range.effectiveEnd);

  const totalSeconds = days.reduce((sum, d) => sum + d.seconds, 0);
  const studiedDays = days.filter((d) => d.seconds > 0).length;
  const best = days.reduce((top, d) => (d.seconds > top.seconds ? d : top), days[0]);

  return {
    month,
    thisMonth,
    prevMonth: addMonths(month, -1),
    nextMonth: month < thisMonth ? addMonths(month, 1) : null,
    days: [...days].reverse(), // dia mais recente primeiro
    totalSeconds,
    studiedDays,
    periodDays: days.length,
    avgSecondsPerStudiedDay: studiedDays === 0 ? 0 : Math.round(totalSeconds / studiedDays),
    best: best && best.seconds > 0 ? { date: best.date, seconds: best.seconds } : null,
  };
}

/** Total de horas estudadas em todos os períodos (inclui horas manuais e sessões editadas). */
export async function getAllTime(userId: string, source: HoursSource = "all") {
  const totals = await repo.allTimeTotals(userId, source);
  return {
    totalSeconds: totals.totalSeconds,
    sessionsCount: totals.sessionsCount,
    firstDate: totals.firstEndedAt ? toLocalISO(totals.firstEndedAt) : null,
  };
}

/** Desempenho de um ano: resumo, comparação com o ano anterior, os 12 meses e o resumo de todos os anos. */
export async function getYearly(userId: string, yearParam?: string, source: HoursSource = "all") {
  const today = todayISO();
  const thisYear = Number(today.slice(0, 4));
  const year = Math.min(yearParam && isValidYear(yearParam) ? Number(yearParam) : thisYear, thisYear);
  const prevYear = year - 1;

  const startISO = `${year}-01-01`;
  const endISO = `${year}-12-31`;
  const effectiveEnd = year === thisYear ? today : endISO;

  const [sessions, records, questions, prevQuestions] = await Promise.all([
    repo.listFinishedSince(userId, "2000-01-01", undefined, source),
    repo.listQuestionRecordsSince(userId, "2000-01-01"),
    getStatsBetween(userId, startISO, endISO),
    getStatsBetween(userId, `${prevYear}-01-01`, `${prevYear}-12-31`),
  ]);

  const perf = aggregate(sessions, startISO, effectiveEnd, today);
  const prev = aggregate(sessions, `${prevYear}-01-01`, `${prevYear}-12-31`, today);
  const years = buildYearsOverview(sessions, records, thisYear);
  const firstYear = years[0]?.year ?? thisYear;

  return {
    year,
    thisYear,
    prevYear: year > firstYear ? prevYear : null,
    nextYear: year < thisYear ? year + 1 : null,
    perf: {
      totalSeconds: perf.totalSeconds,
      studiedDays: perf.studiedDays,
      periodDays: perf.periodDays,
      avgSecondsPerStudiedDay: perf.avgSecondsPerStudiedDay,
      sessionsCount: perf.sessionsCount,
      bySubject: perf.bySubject,
    },
    previous: { seconds: prev.totalSeconds, studiedDays: prev.studiedDays },
    questions,
    previousQuestions: { total: prevQuestions.total, percent: prevQuestions.percent },
    months: buildYearOverview(sessions, records, `${year}-12`, 12),
    years,
  };
}
