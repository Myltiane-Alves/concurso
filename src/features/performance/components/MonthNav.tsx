import { NavLink } from "@/components/NavLink";
import { monthLabel } from "../utils/monthly";
import { buildPath, type HoursSource } from "../utils/source";

type Props = { basePath: string; month: string; prevMonth: string; nextMonth: string | null; source?: HoursSource };

export function MonthNav({ basePath, month, prevMonth, nextMonth, source = "all" }: Props) {
  return (
    <div className="week-nav">
      <NavLink to={buildPath(basePath, { mes: prevMonth }, source)}>← {monthLabel(prevMonth, "short")}</NavLink>
      <strong className="month-title">{monthLabel(month)}</strong>
      {nextMonth ? <NavLink to={buildPath(basePath, { mes: nextMonth }, source)}>{monthLabel(nextMonth, "short")} →</NavLink> : <span />}
    </div>
  );
}
