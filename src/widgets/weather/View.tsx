"use client";
import type { WidgetViewProps } from "@/lib/types";
import type { WeatherData } from "./load";

/** WMO weather codes → emoji + label. */
function describe(code: number): [string, string] {
  if (code === 0) return ["☀️", "Clear"];
  if (code <= 2) return ["🌤️", "Partly cloudy"];
  if (code === 3) return ["☁️", "Overcast"];
  if (code <= 48) return ["🌫️", "Fog"];
  if (code <= 57) return ["🌦️", "Drizzle"];
  if (code <= 67) return ["🌧️", "Rain"];
  if (code <= 77) return ["🌨️", "Snow"];
  if (code <= 82) return ["🌧️", "Showers"];
  if (code <= 86) return ["🌨️", "Snow showers"];
  return ["⛈️", "Thunderstorm"];
}

export function WeatherView({ data }: WidgetViewProps<WeatherData>) {
  const [icon, label] = describe(data.now.code);
  return (
    <div>
      <div className="weather-now">
        <span className="weather-icon">{icon}</span>
        <div>
          <div className="big">{Math.round(data.now.temp)}°</div>
          <div className="muted">
            {label} · feels {Math.round(data.now.feels)}° · {data.place}
          </div>
          <div className="muted small">
            🌅 {data.sun.rise} · 🌇 {data.sun.set} · 💨 {Math.round(data.now.wind)} km/h
          </div>
        </div>
      </div>
      <div className="weather-days">
        {data.days.map((d) => (
          <div key={d.date} className="weather-day">
            <div className="muted">{new Date(d.date).toLocaleDateString("en-GB", { weekday: "short" })}</div>
            <div>{describe(d.code)[0]}</div>
            <div>
              {Math.round(d.max)}° <span className="muted">{Math.round(d.min)}°</span>
            </div>
            <div className="muted small">{d.rain ?? 0}% 💧</div>
          </div>
        ))}
      </div>
    </div>
  );
}
