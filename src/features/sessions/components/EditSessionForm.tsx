"use client";

import { ActionForm } from "@/components/ActionForm";
import { editSessionAction } from "../actions";

type Props = {
  session: { id: string; totalSeconds: number | null; notes: string | null; difficulties: string | null };
  onDone?: () => void;
};

export function EditSessionForm({ session, onDone }: Props) {
  const total = session.totalSeconds ?? 0;

  return (
    <ActionForm action={editSessionAction} submitLabel="Salvar alterações" onSuccess={onDone}>
      <input type="hidden" name="id" value={session.id} />

      <div className="form-grid">
        <label>
          Horas
          <input name="hours" type="number" min={0} max={24} defaultValue={Math.floor(total / 3600)} required />
        </label>
        <label>
          Minutos
          <input
            name="minutes"
            type="number"
            min={0}
            max={59}
            defaultValue={Math.floor((total % 3600) / 60)}
            required
          />
        </label>
      </div>

      <label>
        Observações
        <textarea name="notes" rows={2} defaultValue={session.notes ?? ""} />
      </label>
      <label>
        Dificuldades
        <textarea name="difficulties" rows={2} defaultValue={session.difficulties ?? ""} />
      </label>
    </ActionForm>
  );
}
