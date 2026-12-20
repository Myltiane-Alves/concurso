"use client";

import { useQuery } from "@tanstack/react-query";
import { isoToDate } from "@/lib/dates";
import { formatDate, formatDuration } from "@/lib/format";
import { queries } from "@/lib/queries";

/** Total de horas estudadas em todos os períodos. Busca os próprios dados (e compartilha o cache entre as abas). */
export function AllTimeStat() {
  const { data, isPending, isError } = useQuery(queries.allTime());

  return (
    <div className="card stat highlight">
      <span className="muted">Total de horas estudadas</span>
      <strong>{isPending ? "..." : isError || !data ? "—" : formatDuration(data.totalSeconds)}</strong>
      <span className="muted small">
        {data && data.sessionsCount > 0
          ? `Todos os períodos · ${data.sessionsCount} sessão(ões)${
              data.firstDate ? ` · desde ${formatDate(isoToDate(data.firstDate))}` : ""
            }`
          : "Todos os períodos"}
      </span>
    </div>
  );
}
