import { NavLink } from "@/components/NavLink";
import { buildPath, type HoursSource } from "../utils/source";

type Props = { active: "period" | "monthly" | "daily" | "yearly"; source?: HoursSource };

const TABS = [
  { key: "period", path: "/desempenho", label: "Por período" },
  { key: "daily", path: "/desempenho/diario", label: "Dia a dia" },
  { key: "monthly", path: "/desempenho/mensal", label: "Mês a mês" },
  { key: "yearly", path: "/desempenho/anual", label: "Ano a ano" },
] as const;

export function PerformanceTabs({ active, source = "all" }: Props) {
  return (
    <div className="tabs">
      {TABS.map((tab) => (
        <NavLink
          key={tab.key}
          to={buildPath(tab.path, {}, source)}
          className={`tab ${active === tab.key ? "active" : ""}`}
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  );
}
