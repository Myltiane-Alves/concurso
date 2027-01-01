import { NavLink } from "@/components/NavLink";
import { buildPath, type HoursSource } from "../utils/source";

type Props = {
  basePath: string;
  year: number;
  prevYear: number | null;
  nextYear: number | null;
  source?: HoursSource;
};

export function YearNav({ basePath, year, prevYear, nextYear, source = "all" }: Props) {
  return (
    <div className="week-nav">
      {prevYear ? (
        <NavLink to={buildPath(basePath, { ano: String(prevYear) }, source)}>← {prevYear}</NavLink>
      ) : (
        <span />
      )}
      <strong className="month-title">{year}</strong>
      {nextYear ? (
        <NavLink to={buildPath(basePath, { ano: String(nextYear) }, source)}>{nextYear} →</NavLink>
      ) : (
        <span />
      )}
    </div>
  );
}
