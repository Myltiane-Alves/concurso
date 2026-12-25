import { NavLink } from "@/components/NavLink";
import { buildPath, type HoursSource } from "../utils/source";

type Props = { active: "period" | "monthly" | "daily"; source?: HoursSource };

export function PerformanceTabs({ active, source = "all" }: Props) {
  return (
    <div className="tabs">
      <NavLink to={buildPath("/desempenho", {}, source)} className={`tab ${active === "period" ? "active" : ""}`}>
        Por período
      </NavLink>
      <NavLink to={buildPath("/desempenho/diario", {}, source)} className={`tab ${active === "daily" ? "active" : ""}`}>
        Dia a dia
      </NavLink>
      <NavLink to={buildPath("/desempenho/mensal", {}, source)} className={`tab ${active === "monthly" ? "active" : ""}`}>
        Mês a mês
      </NavLink>
    </div>
  );
}
