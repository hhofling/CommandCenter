import type { WidgetPlugin } from "@/lib/types";

export interface PowerConfig {
  /** Swedish price area: SE1 Luleå, SE2 Sundsvall, SE3 Stockholm, SE4 Malmö. */
  area: "SE1" | "SE2" | "SE3" | "SE4";
}

export interface PricePoint { start: string; ore: number }
export interface PowerData {
  area: string;
  /** Hourly averages in öre/kWh (spot price, excl. VAT and fees). */
  hours: PricePoint[];
  now?: number;
  cheapest: PricePoint;
  priciest: PricePoint;
}

/** Stockholm local date as YYYY/MM-DD for the elprisetjustnu.se API. */
function stockholmDate(d: Date) {
  const [y, m, day] = d.toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" }).split("-");
  return `${y}/${m}-${day}`;
}

async function day(date: Date, area: string) {
  const res = await fetch(`https://www.elprisetjustnu.se/api/v1/prices/${stockholmDate(date)}_${area}.json`, {
    cache: "no-store",
  });
  if (res.status === 404) return []; // tomorrow's prices are published around 13:00
  if (!res.ok) throw new Error(`elprisetjustnu.se: ${res.status}`);
  return (await res.json()) as { SEK_per_kWh: number; time_start: string }[];
}

/** elprisetjustnu.se: free Nord Pool spot prices for Sweden, no key. */
export const power: WidgetPlugin<PowerConfig, PowerData> = {
  type: "power",
  async load({ area }) {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86_400_000);
    const raw = [...(await day(now, area)), ...(await day(tomorrow, area))];

    // Prices come per 15 minutes; average them into hours for a readable chart.
    const byHour = new Map<string, number[]>();
    for (const p of raw) {
      const key = p.time_start.slice(0, 13); // "2026-12-06T14"
      byHour.set(key, [...(byHour.get(key) ?? []), p.SEK_per_kWh * 100]);
    }
    const all = [...byHour].map(([k, v]) => ({
      start: raw.find((p) => p.time_start.startsWith(k))!.time_start,
      ore: v.reduce((a, b) => a + b, 0) / v.length,
    }));
    // Show from the current hour onwards.
    const hours = all.filter((h) => new Date(h.start).getTime() > now.getTime() - 3_600_000);
    if (!hours.length) throw new Error("No prices published yet");
    const sorted = [...hours].sort((a, b) => a.ore - b.ore);
    return { area, hours, now: hours[0]?.ore, cheapest: sorted[0], priciest: sorted[sorted.length - 1] };
  },
};
