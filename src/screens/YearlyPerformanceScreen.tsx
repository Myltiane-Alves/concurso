"use client";

import { useQuery } from "@tanstack/react-query";
import { Async } from "@/components/Async";
import { formatDuration } from "@/lib/format";
import { queries } from "@/lib/queries";
import { AllTimeStat } from "@/features/performance/components/AllTimeStat";
import { DailyHoursChart } from "@/features/performance/components/DailyHoursChart";
import { Delta } from "@/features/performance/components/Delta";
import { MonthsTable } from "@/features/performance/components/MonthsTable";
import { PerformanceTabs } from "@/features/performance/components/PerformanceTabs";
import { SourceFilter } from "@/features/performance/components/SourceFilter";
import { YearNav } from "@/features/performance/components/YearNav";
import { YearsTable } from "@/features/performance/components/YearsTable";
import { monthLabel } from "@/features/performance/utils/monthly";
import { parseSource } from "@/features/performance/utils/source";
import { AccuracyBySubject } from "@/features/questions/components/AccuracyBySubject";

export function YearlyPerformanceScreen({ ano, origem }: { ano?: string; origem?: string }) {
  const source = parseSource(origem);
  const query = useQuery(queries.yearlyPerformance(ano, origem));

  return (
    <>
      <div className="page-header">
        <h1>Desempenho</h1>
      </div>
      <PerformanceTabs active="yearly" source={source} />
      <SourceFilter basePath="/desempenho/anual" params={{ ano }} source={source} />

      <Async query={query}>
        {({ year, prevYear, nextYear, perf, previous, questions, previousQuestions, months, years }) => {
          const monthData = months.map((m) => ({
            label: monthLabel(m.month, "short"),
            minutes: Math.round(m.seconds / 60),
          }));
          const yearData = years.map((y) => ({ label: String(y.year), minutes: Math.round(y.seconds / 60) }));
          const maxSubject = Math.max(1, ...perf.bySubject.map((s) => s.seconds));

          return (
            <>
              <YearNav basePath="/desempenho/anual" year={year} prevYear={prevYear} nextYear={nextYear} source={source} />

              <div className="stats">
                <AllTimeStat source={source} />
                <div className="card stat">
                  <span className="muted">Tempo estudado em {year}</span>
                  <strong>{formatDuration(perf.totalSeconds)}</strong>
                  <Delta current={perf.totalSeconds} previous={previous.seconds} unit="percent" label="ano anterior" />
                </div>
                <div className="card stat">
                  <span className="muted">Dias estudados</span>
                  <strong>
                    {perf.studiedDays}/{perf.periodDays}
                  </strong>
                  <Delta
                    current={perf.studiedDays}
                    previous={previous.studiedDays}
                    unit="percent"
                    label="ano anterior"
                  />
                </div>
                <div className="card stat">
                  <span className="muted">Média por dia estudado</span>
                  <strong>{formatDuration(perf.avgSecondsPerStudiedDay)}</strong>
                </div>
                <div className="card stat">
                  <span className="muted">Sessões</span>
                  <strong>{perf.sessionsCount}</strong>
                </div>
                <div className="card stat">
                  <span className="muted">Questões</span>
                  <strong>{questions.total > 0 ? `${questions.total} · ${questions.percent}%` : "—"}</strong>
                  {questions.total > 0 && previousQuestions.total > 0 && (
                    <Delta
                      current={questions.percent}
                      previous={previousQuestions.percent}
                      unit="points"
                      label="ano anterior"
                    />
                  )}
                </div>
              </div>

              <div className="card">
                <h2>Tempo estudado por mês em {year}</h2>
                {perf.totalSeconds === 0 ? (
                  <p className="muted">Nenhuma sessão finalizada neste ano.</p>
                ) : (
                  <DailyHoursChart data={monthData} />
                )}
              </div>

              <div className="card">
                <h2>Meses de {year}</h2>
                <MonthsTable overview={months} selected="" source={source} />
                <p className="muted small">Clique no nome de um mês para ver o detalhe dele.</p>
              </div>

              <div className="card">
                <h2>Tempo por disciplina em {year}</h2>
                {perf.bySubject.length === 0 ? (
                  <p className="muted">Sem dados neste ano.</p>
                ) : (
                  perf.bySubject.map((s) => (
                    <div key={s.id} className="bar-row">
                      <div className="bar-label">
                        <span>{s.name}</span>
                        <span className="muted small">
                          {formatDuration(s.seconds)} · {Math.round((s.seconds / perf.totalSeconds) * 100)}%
                        </span>
                      </div>
                      <div className="progress">
                        <div className="progress-fill" style={{ width: `${(s.seconds / maxSubject) * 100}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="card">
                <h2>Questões e acertos em {year}</h2>
                {questions.total === 0 ? (
                  <p className="muted">Nenhuma questão registrada neste ano.</p>
                ) : (
                  <>
                    <p>
                      <strong>{questions.percent}%</strong> de acertos · {questions.correct} acertos em{" "}
                      {questions.total} questões
                    </p>
                    <AccuracyBySubject items={questions.bySubject} />
                  </>
                )}
              </div>

              <div className="card">
                <h2>Todos os anos</h2>
                {years.length > 1 && <DailyHoursChart data={yearData} />}
                <YearsTable years={years} selected={year} source={source} />
                <p className="muted small">Clique em um ano para ver o detalhe dele.</p>
              </div>
            </>
          );
        }}
      </Async>
    </>
  );
}
