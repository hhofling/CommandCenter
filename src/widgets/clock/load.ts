import type { WidgetPlugin } from "@/lib/types";

export interface ClockConfig { timeZone?: string; greetingName?: string }

/** The clock ticks in the browser; the server only passes config through. */
export const clock: WidgetPlugin<ClockConfig, ClockConfig> = {
  type: "clock",
  load: async (config) => config,
};
