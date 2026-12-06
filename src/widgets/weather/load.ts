import type { WidgetPlugin } from "@/lib/types";

export interface WeatherConfig { latitude: number; longitude: number; place: string; timeZone?: string }

export interface WeatherData {
  place: string;
  now: { temp: number; feels: number; code: number; wind: number };
  days: { date: string; min: number; max: number; code: number; rain: number }[];
  /** Local "HH:MM" for today. */
  sun: { rise: string; set: string };
}

/** Open-Meteo: free, no API key. https://open-meteo.com */
export const weather: WidgetPlugin<WeatherConfig, WeatherData> = {
  type: "weather",
  async load({ latitude, longitude, place, timeZone = "auto" }) {
    const q = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
      forecast_days: "4",
      timezone: timeZone,
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Open-Meteo: ${res.status}`);
    const j = await res.json();
    return {
      place,
      now: {
        temp: j.current.temperature_2m,
        feels: j.current.apparent_temperature,
        code: j.current.weather_code,
        wind: j.current.wind_speed_10m,
      },
      sun: { rise: j.daily.sunrise[0].slice(11, 16), set: j.daily.sunset[0].slice(11, 16) },
      days: j.daily.time.map((date: string, i: number) => ({
        date,
        min: j.daily.temperature_2m_min[i],
        max: j.daily.temperature_2m_max[i],
        code: j.daily.weather_code[i],
        rain: j.daily.precipitation_probability_max[i],
      })),
    };
  },
};
