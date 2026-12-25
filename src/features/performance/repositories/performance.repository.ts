import { prisma } from "@/lib/prisma";
import { dayRange, isoToDate } from "@/lib/dates";
import type { HoursSource } from "../utils/source";

const manualFilter = (source: HoursSource) => (source === "all" ? {} : { manual: source === "manual" });

export function listFinishedSince(
  userId: string,
  startISO: string,
  endISO?: string,
  source: HoursSource = "all"
) {
  return prisma.studySession.findMany({
    where: { userId, status: "FINISHED", ...manualFilter(source), endedAt: { gte: dayRange(startISO).start, ...(endISO ? { lte: dayRange(endISO).end } : {}) },
    },
    select: {
      endedAt: true,
      totalSeconds: true,
      subjectId: true,
      subject: { select: { name: true } },
    },
  });
}

export function listDifficulties(userId: string, take: number) {
  return prisma.studySession.findMany({
    where: { userId, status: "FINISHED", difficulties: { not: null } },
    orderBy: { endedAt: "desc" },
    take,
    select: {
      id: true,
      endedAt: true,
      difficulties: true,
      subject: { select: { name: true } },
      topic: { select: { code: true, title: true } },
    },
  });
}

export function listQuestionRecordsSince(userId: string, startISO: string) {
  return prisma.questionRecord.findMany({
    where: { userId, date: { gte: isoToDate(startISO) } },
    select: { date: true, total: true, correct: true },
  });
}

/** Totais de todo o histórico: tempo, quantidade de sessões e data da primeira. */
export async function allTimeTotals(userId: string, source: HoursSource = "all") {
  const result = await prisma.studySession.aggregate({
    where: { userId, status: "FINISHED", ...manualFilter(source) },
    _sum: { totalSeconds: true },
    _count: { _all: true },
    _min: { endedAt: true },
  });
  return {
    totalSeconds: result._sum.totalSeconds ?? 0,
    sessionsCount: result._count._all,
    firstEndedAt: result._min.endedAt,
  };
}
