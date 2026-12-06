"use client";
import type { WidgetViewProps } from "@/lib/types";
import type { PowerData } from "./load";

const hour = (iso: string) => iso.slice(11, 13); // prices are in Swedish local time already
const ore = (n: number) => `${Math.round(n)} öre`;

export function PowerView({ data }: WidgetViewProps<PowerData>) {
  const max = Math.max(...data.hours.map((h) => h.ore), 1);
  return (
    <div>
      <div className="weather-now">
        <div>
          <div className="big">{data.now != null ? Math.round(data.now) : "–"}</div>
          <div className="muted">öre/kWh just nu · {data.area}</div>
        </div>
      </div>
      <div className="bars" role="img" aria-label="Electricity price per hour">
        {data.hours.map((h, i) => (
          <div
            key={h.start}
            className={`bar ${i === 0 ? "current" : ""} ${h.start === data.cheapest.start ? "cheap" : ""}`}
            style={{ height: `${Math.max(4, (h.ore / max) * 100)}%` }}
            title={`${hour(h.start)}:00 · ${ore(h.ore)}`}
          />
        ))}
      </div>
      <div className="muted small">
        Billigast {hour(data.cheapest.start)}:00 ({ore(data.cheapest.ore)}) · Dyrast {hour(data.priciest.start)}:00 (
        {ore(data.priciest.ore)})
      </div>
    </div>
  );
}
