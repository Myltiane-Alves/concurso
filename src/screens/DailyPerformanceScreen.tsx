"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Async } from "@/components/Async";
import { dayMonthLabel, weekdayLabel } from "@/lib/dates";
import { formatDuration } from "@/lib/format";
import { queries } from "@/lib/queries";
import { AllTimeStat } from "@/features/performance/components/AllTimeStat";
import { DaysTable } from "@/features/performance/components/DaysTable";
import { MonthNav } from "@/features/performance/components/MonthNav";
import { PerformanceTabs } from "@/features/performance/components/PerformanceTabs";
import { SourceFilter } from "@/features/performance/components/SourceFilter";
import { parseSource } from "@/features/performance/utils/source";

export function DailyPerformanceScreen({ mes, origem }: { mes?: string; origem?: string }) {
  const source = parseSource(origem);
  const query = useQuery(queries.dailyPerformance(mes, origem));
  const [hideEmpty, setHideEmpty] = useState(false);

  return (
    <>
      <div className="page-header">
        <h1>Desempenho</h1>
      </div>
      <PerformanceTabs active="daily" source={source} />
      <SourceFilter basePath="/desempenho/diario" params={{ mes }} source={source} />

      <Async query={query}>
        {({ month, prevMonth, nextMonth, days, totalSeconds, studiedDays, periodDays, avgSecondsPerStudiedDay, best }) => (
          <>
            <MonthNav basePath="/desempenho/diario" month={month} prevMonth={prevMonth} nextMonth={nextMonth} source={source} />

            <div className="stats">
              <AllTimeStat source={source} />
              <div className="card stat">
                <span className="muted">Total no mês</span>
                <strong>{formatDuration(totalSeconds)}</strong>
              </div>
              <div className="card stat">
                <span className="muted">Dias estudados</span>
                <strong>
                  {studiedDays}/{periodDays}
                </strong>
              </div>
              <div className="card stat">
                <span className="muted">Média por dia estudado</span>
                <strong>{formatDuration(avgSecondsPerStudiedDay)}</strong>
              </div>
              <div className="card stat">
                <span className="muted">Melhor dia</span>
                <strong>{best ? formatDuration(best.seconds) : "—"}</strong>
                {best && (
                  <span className="muted small">
                    {weekdayLabel(best.date)} {dayMonthLabel(best.date)}
                  </span>
                )}
              </div>
            </div>

            <div className="card">
              <div className="page-header">
                <h2>Horas estudadas por dia</h2>
                <label className="check-label small">
                  <input type="checkbox" checked={hideEmpty} onChange={(e) => setHideEmpty(e.target.checked)} />
                  Ocultar dias sem estudo
                </label>
              </div>
              <DaysTable days={hideEmpty ? days.filter((d) => d.seconds > 0) : days} />
              <p className="muted small">Clique na seta de um dia para ver as disciplinas estudadas.</p>
            </div>
          </>
        )}
      </Async>
    </>
  );
}
