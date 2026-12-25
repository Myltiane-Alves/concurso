"use client";

import { useQuery } from "@tanstack/react-query";
import { isoToDate } from "@/lib/dates";
import { formatDate, formatDuration } from "@/lib/format";
import { queries } from "@/lib/queries";
import { sourceParam, type HoursSource } from "../utils/source";

const TITLE: Record<HoursSource, string> = {
  all: "Total de horas estudadas",
  timer: "Total de horas (cronômetro)",
  manual: "Total de horas adicionadas manualmente",
};

/** Total de horas em todos os períodos. Busca os próprios dados (e compartilha o cache entre as abas). */
export function AllTimeStat({ source = "all" }: { source?: HoursSource }) {
  const { data, isPending, isError } = useQuery(queries.allTime(sourceParam(source)));

  return (
    <div className="card stat highlight">
      <span className="muted">{TITLE[source]}</span>
      <strong>{isPending ? "..." : isError || !data ? "—" : formatDuration(data.totalSeconds)}</strong>
      <span className="muted small">
        {data && data.sessionsCount > 0
          ? `Todos os períodos · ${data.sessionsCount} registro(s)${
              data.firstDate ? ` · desde ${formatDate(isoToDate(data.firstDate))}` : ""
            }`
          : "Todos os períodos"}
      </span>
    </div>
  );
}
