import type { PatternOccurrence } from "@/lib/analysis";

const patternNames: Record<PatternOccurrence["pattern"], string> = {
  hammer: "Hammer",
  shooting_star: "Shooting Star",
  bullish_engulfing: "Bullish Engulfing",
  bearish_engulfing: "Bearish Engulfing",
  morning_star: "Morning Star",
  evening_star: "Evening Star"
};

export function PatternHighlights({ patterns }: { patterns: PatternOccurrence[] }) {
  if (!patterns.length) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-400">
        No se detectaron patrones destacados en el período seleccionado.
      </div>
    );
  }

  const latest = [...patterns]
    .sort((a, b) => b.index - a.index)
    .slice(0, 5);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {latest.map((pattern) => (
        <div
          key={`${pattern.pattern}-${pattern.index}`}
          className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 shadow-lg shadow-slate-950/40"
        >
          <div className="flex items-center justify-between text-sm uppercase tracking-wider text-slate-400">
            <span>{patternNames[pattern.pattern]}</span>
            <span className={pattern.signal === "bullish" ? "text-emerald-400" : "text-rose-400"}>
              {pattern.signal === "bullish" ? "Bullish" : "Bearish"}
            </span>
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-100">
            {(pattern.confidence * 100).toFixed(0)}%
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Confianza basada en la estructura de la vela y volumen relativo.
          </p>
        </div>
      ))}
    </div>
  );
}
