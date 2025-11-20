import { NextResponse } from "next/server";
import { runAnalysis, Candle } from "@/lib/analysis";

interface AnalyzePayload {
  symbol: string;
  interval: "1d" | "1wk" | "1mo";
  range: "3mo" | "6mo" | "1y" | "2y" | "5y";
}

const rangeToDays: Record<AnalyzePayload["range"], number> = {
  "3mo": 90,
  "6mo": 180,
  "1y": 365,
  "2y": 365 * 2,
  "5y": 365 * 5
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzePayload;
    const symbol = body.symbol.trim().toUpperCase();

    if (!symbol) {
      return NextResponse.json({ error: "El símbolo es obligatorio" }, { status: 400 });
    }

    const interval = body.interval ?? "1d";
    const range = body.range ?? "1y";

    const now = new Date();
    const days = rangeToDays[range] ?? 365;
    const period1 = Math.floor((now.getTime() - days * 24 * 60 * 60 * 1000) / 1000);
    const period2 = Math.floor(now.getTime() / 1000);

    const url = new URL(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`);
    url.searchParams.set("period1", String(period1));
    url.searchParams.set("period2", String(period2));
    url.searchParams.set("interval", interval);
    url.searchParams.set("includePrePost", "false");
    url.searchParams.set("events", "div,splits");

    const res = await fetch(url.toString(), { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) {
      return NextResponse.json(
        { error: "No fue posible obtener datos desde la API de Yahoo Finance" },
        { status: res.status }
      );
    }

    const payload = (await res.json()) as Record<string, any>;
    const result = payload?.chart?.result?.[0];
    if (!result?.timestamp?.length) {
      return NextResponse.json({ error: "No se encontraron datos para el símbolo" }, { status: 404 });
    }

    const { timestamp, indicators } = result;
    const quote = indicators?.quote?.[0];

    if (!quote) {
      return NextResponse.json({ error: "Datos incompletos para construir las velas" }, { status: 422 });
    }

    const candles: Candle[] = timestamp
      .map((time: number, index: number) => ({
        time: time * 1000,
        open: Number(quote.open?.[index] ?? 0),
        high: Number(quote.high?.[index] ?? 0),
        low: Number(quote.low?.[index] ?? 0),
        close: Number(quote.close?.[index] ?? 0),
        volume: Number(quote.volume?.[index] ?? 0)
      }))
      .filter((candle: Candle) => candle.open && candle.high && candle.low && candle.close);

    const analysis = runAnalysis(candles);

    return NextResponse.json({
      symbol,
      interval,
      range,
      candles,
      analysis
    });
  } catch (error: unknown) {
    console.error("Analysis error", error);
    return NextResponse.json(
      { error: "No fue posible analizar los datos. Revisa el símbolo o intenta nuevamente." },
      { status: 500 }
    );
  }
}
