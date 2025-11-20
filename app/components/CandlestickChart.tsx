"use client";

import { useEffect, useRef } from "react";
import { createChart, ColorType, type CandlestickData } from "lightweight-charts";
import type { Candle } from "@/lib/analysis";

interface CandlestickChartProps {
  candles: Candle[];
}

export function CandlestickChart({ candles }: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || !candles.length) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#0f172a" },
        textColor: "#e2e8f0"
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.2)" },
        horzLines: { color: "rgba(148, 163, 184, 0.2)" }
      },
      crosshair: {
        mode: 1
      },
      rightPriceScale: {
        borderColor: "#334155"
      },
      timeScale: {
        borderColor: "#334155"
      },
      width: containerRef.current.clientWidth,
      height: 420
    });

    const series = chart.addCandlestickSeries({
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderDownColor: "#ef4444",
      borderUpColor: "#22c55e",
      wickDownColor: "#ef4444",
      wickUpColor: "#22c55e"
    });

    const chartData: CandlestickData[] = candles.map((candle) => ({
      time: (candle.time / 1000) as CandlestickData["time"],
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close
    }));

    series.setData(chartData);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        chart.applyOptions({ width });
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [candles]);

  return <div ref={containerRef} className="w-full" />;
}
