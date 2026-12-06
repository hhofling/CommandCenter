"use client";
import type { WidgetViewProps } from "@/lib/types";
import type { CalendarData } from "./load";

function dayLabel(d: Date) {
  const today = new Date();
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(today).setHours(0, 0, 0, 0)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
}

export function CalendarView({ data }: WidgetViewProps<CalendarData>) {
  if (!data.events.length) return <div className="muted">Nothing coming up 🎉</div>;
  let lastDay = "";
  return (
    <ul className="list">
      {data.demo && <li className="badge">Demo data: set CALENDAR_ICS_URL</li>}
      {data.events.map((e, i) => {
        const start = new Date(e.start);
        const day = dayLabel(start);
        const header = day !== lastDay ? ((lastDay = day), <div className="list-day">{day}</div>) : null;
        return (
          <li key={i}>
            {header}
            <div className="event">
              <span className="event-time">
                {e.allDay ? "All day" : start.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span>
                {e.title}
                {e.location && <span className="muted small"> · {e.location}</span>}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
