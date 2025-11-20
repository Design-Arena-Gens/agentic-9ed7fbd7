import type { TrendProjection } from "@/lib/analysis";

const labels: Record<TrendProjection["direction"], string> = {
  bullish: "Tendencia Alcista",
  bearish: "Tendencia Bajista",
  neutral: "Tendencia Neutral"
};

export function TrendCard({ trend }: { trend: TrendProjection }) {
  const directionClass =
    trend.direction === "bullish"
      ? "text-emerald-400 border-emerald-500/40"
      : trend.direction === "bearish"
      ? "text-rose-400 border-rose-500/40"
      : "text-slate-300 border-slate-500/30";

  return (
    <div className={`rounded-xl border bg-slate-900/50 p-5 shadow-lg shadow-slate-950/40 ${directionClass}`}>
      <p className="text-sm uppercase tracking-wide">Tendencia proyectada</p>
      <h3 className="mt-2 text-3xl font-semibold text-slate-100">{labels[trend.direction]}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase text-slate-400">Pendiente normalizada</p>
          <p className="text-lg font-semibold text-slate-100">{trend.slope.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-400">Confianza</p>
          <p className="text-lg font-semibold text-slate-100">{(trend.confidence * 100).toFixed(0)}%</p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-400">Duración estimada</p>
          <p className="text-lg font-semibold text-slate-100">{trend.expectedDuration} velas</p>
        </div>
      </div>
    </div>
  );
}
