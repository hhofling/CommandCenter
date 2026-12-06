"use client";
import type { WidgetViewProps } from "@/lib/types";
import type { StocksData } from "./load";

function Sparkline({ values, up }: { values: number[]; up: boolean }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * 100},${max === min ? 15 : 28 - ((v - min) / (max - min)) * 26}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="spark" aria-hidden>
      <polyline points={pts} fill="none" stroke={up ? "var(--ok)" : "var(--bad)"} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const fmt = (n: number) => n.toLocaleString("sv-SE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function StocksView({ data }: WidgetViewProps<StocksData>) {
  return (
    <ul className="list stocks">
      {data.quotes.map((q) => {
        const up = q.change >= 0;
        return (
          <li key={q.symbol} className="stock">
            <div>
              <div className="stock-name">{q.name}</div>
              <div className="muted small">{q.symbol}</div>
            </div>
            {q.error ? (
              <div className="muted small">Unavailable ({q.error})</div>
            ) : (
              <>
                <Sparkline values={q.history} up={up} />
                <div className="stock-price">
                  <div>
                    {fmt(q.price)} <span className="muted small">{q.currency}</span>
                  </div>
                  <div className={`small ${up ? "pos" : "neg"}`}>
                    {up ? "▲" : "▼"} {fmt(Math.abs(q.changePct))}%
                  </div>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
