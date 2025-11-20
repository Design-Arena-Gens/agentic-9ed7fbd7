"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { PatternHighlights } from "./components/PatternHighlights";
import { TrendCard } from "./components/TrendCard";
import { BacktestTable } from "./components/BacktestTable";
import type { AnalysisSummary, Candle } from "@/lib/analysis";

const CandlestickChart = dynamic(() => import("./components/CandlestickChart").then((mod) => mod.CandlestickChart), {
  ssr: false
});

type Interval = "1d" | "1wk" | "1mo";
type Range = "3mo" | "6mo" | "1y" | "2y" | "5y";

interface AnalysisResponse {
  symbol: string;
  interval: Interval;
  range: Range;
  candles: Candle[];
  analysis: AnalysisSummary;
}

const intervalOptions: { value: Interval; label: string }[] = [
  { value: "1d", label: "Diario" },
  { value: "1wk", label: "Semanal" },
  { value: "1mo", label: "Mensual" }
];

const rangeOptions: { value: Range; label: string }[] = [
  { value: "3mo", label: "3 meses" },
  { value: "6mo", label: "6 meses" },
  { value: "1y", label: "1 año" },
  { value: "2y", label: "2 años" },
  { value: "5y", label: "5 años" }
];

export default function Home() {
  const [symbol, setSymbol] = useState("AAPL");
  const [interval, setInterval] = useState<Interval>("1d");
  const [range, setRange] = useState<Range>("1y");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalysisResponse | null>(null);

  const handleAnalyze = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol, interval, range })
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "No se pudo obtener el análisis");
      }

      const payload = (await response.json()) as AnalysisResponse;
      setData(payload);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }, [symbol, interval, range]);

  return (
    <main>
      <header className="space-y-4">
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Velas Japonesas</p>
        <h1 className="text-4xl font-semibold text-slate-100 sm:text-5xl">
          Analiza patrones, proyecta tendencias y valida con backtesting
        </h1>
        <p className="max-w-2xl text-slate-400">
          Introduce un símbolo bursátil para evaluar patrones de velas japonesas, analizar la tendencia dominante
          y revisar la reincidencia estadística mediante pruebas históricas.
        </p>
      </header>

      <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/40">
        <form
          className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            handleAnalyze();
          }}
        >
          <label className="flex flex-col text-sm text-slate-300">
            Símbolo
            <input
              value={symbol}
              onChange={(event) => setSymbol(event.target.value.toUpperCase())}
              className="mt-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-semibold uppercase tracking-wide text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
              placeholder="Ej. AAPL, TSLA, MSFT"
              required
            />
          </label>

          <label className="flex flex-col text-sm text-slate-300">
            Intervalo
            <select
              value={interval}
              onChange={(event) => setInterval(event.target.value as Interval)}
              className="mt-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
            >
              {intervalOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-sm text-slate-300">
            Rango
            <select
              value={range}
              onChange={(event) => setRange(event.target.value as Range)}
              className="mt-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
            >
              {rangeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="h-fit self-end rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold uppercase tracking-wide text-emerald-950 transition hover:bg-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
            disabled={loading}
          >
            {loading ? "Analizando..." : "Analizar"}
          </button>
        </form>

        {error ? (
          <div className="mt-6 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        {!data && !loading ? (
          <div className="mt-8 text-sm text-slate-400">
            Realiza una búsqueda para visualizar el gráfico, patrones detectados y resultados de backtesting.
          </div>
        ) : null}
      </section>

      {data ? (
        <section className="mt-10 space-y-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl shadow-slate-950/40">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-100">{data.symbol}</h2>
                <p className="text-sm text-slate-400">
                  Intervalo {intervalOptions.find((option) => option.value === data.interval)?.label.toLowerCase()} · Rango {" "}
                  {rangeOptions.find((option) => option.value === data.range)?.label.toLowerCase()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-4 py-2 text-right">
                <p className="text-xs uppercase text-slate-400">Cierre más reciente</p>
                <p className="text-lg font-semibold text-slate-100">
                  {data.candles.length ? data.candles[data.candles.length - 1].close.toFixed(2) : "--"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <CandlestickChart candles={data.candles} />
            </div>
          </div>

          <TrendCard trend={data.analysis.trend} />

          <div>
            <h3 className="text-xl font-semibold text-slate-100">Patrones más recientes</h3>
            <p className="text-sm text-slate-400">
              Identificamos patrones de velas japonesas relevantes para anticipar posibles cambios de tendencia.
            </p>
            <div className="mt-4">
              <PatternHighlights patterns={data.analysis.patterns} />
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-slate-100">Backtesting de patrones</h3>
            <p className="text-sm text-slate-400">
              Evaluamos la reincidencia y efectividad histórica de los patrones detectados considerando un horizonte
              de 5 velas.
            </p>
            <div className="mt-4">
              <BacktestTable results={data.analysis.backtesting} />
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
