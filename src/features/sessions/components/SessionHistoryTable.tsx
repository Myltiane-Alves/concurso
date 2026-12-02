"use client";

import { useMemo, useState } from "react";
import { Pencil } from "lucide-react";
import { Column } from "primereact/column";
import { AppDataTable } from "@/components/AppDataTable";
import { MutateForm } from "@/components/MutateForm";
import { dateTimeLabel, isoToDate, toLocalISO } from "@/lib/dates";
import { formatDate, formatDuration } from "@/lib/format";
import { restoreSessionAction } from "../actions";
import { EditSessionForm } from "./EditSessionForm";

type Session = {
  id: string;
  endedAt: Date | null;
  totalSeconds: number | null;
  originalSeconds: number | null;
  editedAt: Date | null;
  manual: boolean;
  notes: string | null;
  difficulties: string | null;
  subject: { name: string } | null;
  topic: { code: string | null; title: string } | null;
};

type Row = {
  id: string;
  ts: number;
  dateLabel: string;
  subject: string;
  topic: string;
  manual: boolean;
  edited: boolean;
  origin: string;
  seconds: number;
  duration: string;
  originalLabel: string;
  difficulties: string;
};

export function SessionHistoryTable({ sessions }: { sessions: Session[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = sessions.find((s) => s.id === editingId && !s.manual);

  const rows = useMemo<Row[]>(
    () =>
      sessions.map((s) => {
        const edited = s.originalSeconds !== null;
        return {
          id: s.id,
          ts: s.endedAt ? new Date(s.endedAt).getTime() : 0,
          // Horas manuais não têm horário real: mostra só o dia.
          dateLabel: s.endedAt
            ? s.manual
              ? formatDate(isoToDate(toLocalISO(s.endedAt)))
              : dateTimeLabel(s.endedAt)
            : "",
          subject: s.subject?.name ?? "Disciplina removida",
          topic: s.topic ? `${s.topic.code ? `${s.topic.code} ` : ""}${s.topic.title}` : "",
          manual: s.manual,
          edited,
          origin: s.manual ? "Manual" : edited ? "Cronômetro editada" : "Cronômetro",
          seconds: s.totalSeconds ?? 0,
          duration: formatDuration(s.totalSeconds ?? 0),
          originalLabel: edited ? formatDuration(s.originalSeconds ?? 0) : "",
          difficulties: s.difficulties ?? "",
        };
      }),
    [sessions]
  );

  return (
    <>
      {editing && (
        <div className="edit-box">
          <strong>
            Editar tempo da sessão: {editing.subject?.name ?? "Disciplina removida"}
            {editing.endedAt ? ` · ${dateTimeLabel(editing.endedAt)}` : ""}
          </strong>
          <p className="muted small">
            Tempo medido pelo cronômetro:{" "}
            <strong>{formatDuration(editing.originalSeconds ?? editing.totalSeconds ?? 0)}</strong>. O valor original
            fica guardado e pode ser restaurado.
          </p>

          <EditSessionForm
            key={`${editing.id}-${editing.totalSeconds}`}
            session={editing}
            onDone={() => setEditingId(null)}
          />

          <div className="row-actions">
            {editing.originalSeconds !== null && (
              <MutateForm action={restoreSessionAction}>
                <input type="hidden" name="id" value={editing.id} />
                <button type="submit" className="btn-small">
                  Restaurar tempo original
                </button>
              </MutateForm>
            )}
            <button type="button" className="btn-small" onClick={() => setEditingId(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <AppDataTable
        value={rows}
        sortField="ts"
        globalFields={["dateLabel", "subject", "topic", "origin", "duration", "difficulties"]}
        emptyMessage="Nenhuma sessão encontrada."
      >
        <Column field="dateLabel" header="Data" sortable sortField="ts" />
        <Column
          field="subject"
          header="Disciplina"
          sortable
          body={(r: Row) => (
            <>
              {r.subject}
              {r.manual && <span className="badge-manual">Manual</span>}
              {r.edited && (
                <span className="badge-manual" title={`Tempo original do cronômetro: ${r.originalLabel}`}>
                  Editada
                </span>
              )}
            </>
          )}
        />
        <Column field="topic" header="Conteúdo" sortable />
        <Column
          field="duration"
          header="Tempo"
          sortable
          sortField="seconds"
          body={(r: Row) => (
            <div className="cell-stack">
              <span>{r.duration}</span>
              {r.edited && <span className="muted small">original {r.originalLabel}</span>}
            </div>
          )}
        />
        <Column field="difficulties" header="Dificuldades" />
        <Column
          header="Ações"
          style={{ width: "5rem" }}
          body={(r: Row) =>
            r.manual ? null : (
              <button
                type="button"
                className="btn-icon neutral"
                title="Editar tempo"
                onClick={() => setEditingId(r.id)}
              >
                <Pencil size={16} />
              </button>
            )
          }
        />
      </AppDataTable>
    </>
  );
}
