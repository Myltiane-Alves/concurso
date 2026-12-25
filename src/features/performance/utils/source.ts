/** Origem das horas: tudo, só as medidas pelo cronômetro ou só as adicionadas manualmente. */
export type HoursSource = "all" | "timer" | "manual";

export const SOURCE_OPTIONS: { value: HoursSource; param: string | undefined; label: string }[] = [
  { value: "all", param: undefined, label: "Todas as horas" },
  { value: "timer", param: "cronometro", label: "Horas estudadas (cronômetro)" },
  { value: "manual", param: "manual", label: "Adicionadas manualmente" },
];

export const SOURCE_NOTE: Record<HoursSource, string> = {
  all: "",
  timer: "Mostrando só as horas registradas pelo cronômetro.",
  manual: "Mostrando só as horas adicionadas manualmente.",
};

export function parseSource(value?: string | null): HoursSource {
  return SOURCE_OPTIONS.find((o) => o.param === value)?.value ?? "all";
}

export function sourceParam(source: HoursSource) {
  return SOURCE_OPTIONS.find((o) => o.value === source)?.param;
}

/** Monta o caminho da tela mantendo o filtro de origem (omitido quando é "todas"). */
export function buildPath(base: string, params: Record<string, string | undefined>, source: HoursSource) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) qs.set(key, value);
  const origem = sourceParam(source);
  if (origem) qs.set("origem", origem);
  const text = qs.toString();
  return text ? `${base}?${text}` : base;
}
