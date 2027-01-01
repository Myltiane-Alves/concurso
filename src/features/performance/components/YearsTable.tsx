"use client";

import { useMemo } from "react";
import { Column } from "primereact/column";
import { AppDataTable } from "@/components/AppDataTable";
import { NavLink } from "@/components/NavLink";
import { formatDuration } from "@/lib/format";
import { buildPath, type HoursSource } from "../utils/source";
import type { YearSummary } from "../utils/yearly";

type Row = {
  id: string;
  year: number;
  duration: string;
  seconds: number;
  days: number;
  questions: number;
  questionsLabel: string;
};

export function YearsTable({
  years,
  selected,
  source = "all",
}: {
  years: YearSummary[];
  selected: number;
  source?: HoursSource;
}) {
  const rows = useMemo<Row[]>(
    () =>
      years.map((y) => ({
        id: String(y.year),
        year: y.year,
        duration: y.seconds > 0 ? formatDuration(y.seconds) : "—",
        seconds: y.seconds,
        days: y.studiedDays,
        questions: y.questions,
        questionsLabel: y.questions > 0 ? `${y.questions} · ${y.percent}%` : "—",
      })),
    [years]
  );

  return (
    <AppDataTable
      value={rows}
      sortField="year"
      globalFields={["id", "duration", "questionsLabel"]}
      rowClassName={(r: Row) => (r.year === selected ? "is-selected-row" : "")}
    >
      <Column
        field="year"
        header="Ano"
        sortable
        body={(r: Row) => <NavLink to={buildPath("/desempenho/anual", { ano: r.id }, source)}>{r.year}</NavLink>}
      />
      <Column field="duration" header="Tempo" sortable sortField="seconds" />
      <Column field="days" header="Dias estudados" sortable />
      <Column field="questionsLabel" header="Questões" sortable sortField="questions" />
    </AppDataTable>
  );
}
