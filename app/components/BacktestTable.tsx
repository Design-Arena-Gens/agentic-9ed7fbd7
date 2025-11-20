import type { BacktestResult } from "@/lib/analysis";

const patternLabels: Record<BacktestResult["pattern"], string> = {
  hammer: "Hammer",
  shooting_star: "Shooting Star",
  bullish_engulfing: "Bullish Engulfing",
  bearish_engulfing: "Bearish Engulfing",
  morning_star: "Morning Star",
  evening_star: "Evening Star"
};

export function BacktestTable({ results }: { results: BacktestResult[] }) {
  if (!results.length) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-400">
        Sin datos de backtesting disponibles.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
      <table className="min-w-full divide-y divide-slate-800">
        <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3 text-left">Patrón</th>
            <th className="px-4 py-3 text-right">Ocurrencias</th>
            <th className="px-4 py-3 text-right">% Éxito</th>
            <th className="px-4 py-3 text-right">Retorno promedio</th>
            <th className="px-4 py-3 text-right">Duración media</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 text-sm">
          {results.map((row) => (
            <tr key={row.pattern} className="hover:bg-slate-800/40">
              <td className="px-4 py-3 font-medium text-slate-100">{patternLabels[row.pattern]}</td>
              <td className="px-4 py-3 text-right text-slate-300">{row.occurrences}</td>
              <td
                className={`px-4 py-3 text-right font-semibold ${
                  row.successRate >= 50 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {row.successRate.toFixed(2)}%
              </td>
              <td
                className={`px-4 py-3 text-right font-semibold ${
                  row.averageReturn >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {row.averageReturn.toFixed(2)}%
              </td>
              <td className="px-4 py-3 text-right text-slate-300">{row.averageDuration} velas</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
