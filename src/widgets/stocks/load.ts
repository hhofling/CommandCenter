import type { WidgetPlugin } from "@/lib/types";

export interface StocksConfig {
  /** Yahoo Finance symbols, e.g. "TELIA.ST" (Stockholm), "^OMX" (OMXS30), "AAPL". */
  symbols: { symbol: string; name?: string }[];
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  currency: string;
  /** Recent daily closes, oldest first, for a sparkline. */
  history: number[];
  error?: string;
}

export interface StocksData { quotes: Quote[] }

/** Yahoo Finance chart endpoint: no API key, delayed ~15 min. Unofficial, so errors are per symbol. */
async function quote(symbol: string, name?: string): Promise<Quote> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`;
  try {
    const res = await fetch(url, { cache: "no-store", headers: { "User-Agent": "Mozilla/5.0 CommandCenter" } });
    if (!res.ok) throw new Error(`${res.status}`);
    const r = (await res.json()).chart.result[0];
    const m = r.meta;
    const history: number[] = (r.indicators.quote[0].close as (number | null)[]).filter((x): x is number => x != null);
    // Previous close = the close before the latest trading day.
    const prev = history.length > 1 ? history[history.length - 2] : m.chartPreviousClose;
    const price: number = m.regularMarketPrice;
    return {
      symbol,
      name: name ?? m.shortName ?? symbol,
      price,
      change: price - prev,
      // Prefer Yahoo's own day change when present.
      changePct: typeof m.regularMarketChangePercent === "number" ? m.regularMarketChangePercent : ((price - prev) / prev) * 100,
      currency: m.currency ?? "",
      history,
    };
  } catch (e) {
    return { symbol, name: name ?? symbol, price: NaN, change: 0, changePct: 0, currency: "", history: [], error: (e as Error).message };
  }
}

export const stocks: WidgetPlugin<StocksConfig, StocksData> = {
  type: "stocks",
  async load({ symbols }) {
    return { quotes: await Promise.all(symbols.map((s) => quote(s.symbol, s.name))) };
  },
};
