"use client";
import type { ComponentType } from "react";
import type { WidgetViewProps } from "@/lib/types";
import { CalendarView } from "./calendar/View";
import { ClockView } from "./clock/View";
import { HomeView } from "./home/View";
import { NewsView } from "./news/View";
import { PowerView } from "./power/View";
import { StocksView } from "./stocks/View";
import { WeatherView } from "./weather/View";

/** Register the client view for each widget type (server side lives in ./server.ts). */
export const widgetViews: Record<string, ComponentType<WidgetViewProps>> = {
  clock: ClockView,
  weather: WeatherView,
  calendar: CalendarView,
  news: NewsView,
  home: HomeView,
  stocks: StocksView,
  power: PowerView,
};
