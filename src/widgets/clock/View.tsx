"use client";
import { useEffect, useState } from "react";
import type { WidgetViewProps } from "@/lib/types";
import type { ClockConfig } from "./load";

function greeting(h: number) {
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function ClockView({ data }: WidgetViewProps<ClockConfig>) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return null;
  const tz = data.timeZone;
  return (
    <div className="clock">
      <div className="clock-greeting">
        {greeting(Number(now.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: tz })))}
        {data.greetingName ? `, ${data.greetingName}` : ""}
      </div>
      <div className="clock-time">
        {now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz })}
      </div>
      <div className="muted">
        {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: tz })}
      </div>
    </div>
  );
}
