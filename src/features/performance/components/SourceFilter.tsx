import { NavLink } from "@/components/NavLink";
import { SOURCE_NOTE, SOURCE_OPTIONS, buildPath, type HoursSource } from "../utils/source";

type Props = {
  basePath: string;
  /** Parâmetros da tela que devem ser mantidos ao trocar o filtro (ex.: período ou mês). */
  params: Record<string, string | undefined>;
  source: HoursSource;
};

/** Filtro das horas: todas, só cronômetro ou só adicionadas manualmente. */
export function SourceFilter({ basePath, params, source }: Props) {
  return (
    <div className="source-filter">
      <span className="muted small">Horas:</span>
      <div className="plan-chips">
        {SOURCE_OPTIONS.map((option) => (
          <NavLink
            key={option.value}
            to={buildPath(basePath, params, option.value)}
            className={`chip ${option.value === source ? "active" : ""}`}
          >
            {option.label}
          </NavLink>
        ))}
      </div>
      {SOURCE_NOTE[source] && <span className="muted small">{SOURCE_NOTE[source]}</span>}
    </div>
  );
}
