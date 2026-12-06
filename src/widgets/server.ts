import "server-only";
import type { WidgetPlugin } from "@/lib/types";
import { calendar } from "./calendar/load";
import { clock } from "./clock/load";
import { home } from "./home/load";
import { news } from "./news/load";
import { power } from "./power/load";
import { stocks } from "./stocks/load";
import { weather } from "./weather/load";

/** Register new widget types here (and their view in ./views.tsx). */
export const widgetPlugins: Record<string, WidgetPlugin> = Object.fromEntries(
  [clock, weather, calendar, news, home, stocks, power].map((p) => [p.type, p])
);
