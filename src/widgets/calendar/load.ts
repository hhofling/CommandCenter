import { async as icalAsync, expandRecurringEvent, type VEvent } from "node-ical";
import type { WidgetPlugin } from "@/lib/types";

export interface CalendarConfig {
  /** ICS URL, or omit to use CALENDAR_ICS_URL from the environment. */
  icsUrl?: string;
  days?: number;
  max?: number;
}

export interface CalendarEvent { title: string; start: string; end: string; allDay: boolean; location?: string }
export interface CalendarData { demo: boolean; events: CalendarEvent[] }

function demoEvents(): CalendarEvent[] {
  const at = (dayOffset: number, h: number, m = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  return [
    { title: "Team standup", start: at(0, 9, 30), end: at(0, 9, 45), allDay: false },
    { title: "Lunch with Anna", start: at(0, 12), end: at(0, 13), allDay: false, location: "Café Nero" },
    { title: "Gym", start: at(0, 18), end: at(0, 19), allDay: false },
    { title: "Dentist", start: at(1, 8, 15), end: at(1, 9), allDay: false },
    { title: "Garbage collection", start: at(2, 0), end: at(3, 0), allDay: true },
  ];
}

export const calendar: WidgetPlugin<CalendarConfig, CalendarData> = {
  type: "calendar",
  async load({ icsUrl, days = 7, max = 8 }) {
    const url = icsUrl ?? process.env.CALENDAR_ICS_URL;
    if (!url) return { demo: true, events: demoEvents() };

    const data = await icalAsync.fromURL(url);
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    const to = new Date(from.getTime() + days * 86_400_000);
    const events: CalendarEvent[] = [];

    for (const item of Object.values(data)) {
      if (!item || item.type !== "VEVENT") continue;
      // Handles recurrence rules, exceptions (EXDATE) and moved occurrences (RECURRENCE-ID).
      for (const inst of expandRecurringEvent(item as VEvent, { from, to, expandOngoing: true })) {
        const s = inst.summary as unknown;
        const location = inst.event.location as unknown;
        events.push({
          title: typeof s === "string" ? s : (s as { val?: string })?.val ?? "(no title)",
          start: inst.start.toISOString(),
          end: inst.end.toISOString(),
          allDay: inst.isFullDay,
          location: typeof location === "string" ? location : undefined,
        });
      }
    }
    events.sort((a, b) => a.start.localeCompare(b.start));
    return { demo: false, events: events.slice(0, max) };
  },
};
