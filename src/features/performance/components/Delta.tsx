type Props = {
  current: number;
  previous: number;
  unit: "percent" | "points";
  /** Com o que está comparando (ex.: "mês anterior", "ano anterior"). */
  label?: string;
};

export function Delta({ current, previous, unit, label = "mês anterior" }: Props) {
  if (previous === 0 && current === 0) return null;

  if (unit === "percent") {
    if (previous === 0) return <span className="delta up">sem registro no {label}</span>;
    const change = Math.round(((current - previous) / previous) * 100);
    if (change === 0) return <span className="delta flat">igual ao {label}</span>;
    return (
      <span className={`delta ${change > 0 ? "up" : "down"}`}>
        {change > 0 ? "+" : ""}
        {change}% vs. {label}
      </span>
    );
  }

  const diff = Math.round((current - previous) * 10) / 10;
  if (diff === 0) return <span className="delta flat">igual ao {label}</span>;
  return (
    <span className={`delta ${diff > 0 ? "up" : "down"}`}>
      {diff > 0 ? "+" : ""}
      {diff} p.p. vs. {label}
    </span>
  );
}
