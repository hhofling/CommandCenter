import type { DashboardConfig } from "@/lib/types";

/**
 * Your dashboard. Add, remove or reorder widgets and actions here.
 * Secrets (tokens, private URLs) go in .env.local, not in this file.
 */
const dashboard: DashboardConfig = {
  title: "Command Center",

  widgets: [
    { id: "clock", type: "clock", title: "Now", size: "m", config: { greetingName: "Henrik", timeZone: "Europe/Stockholm" } },
    {
      id: "weather",
      type: "weather",
      title: "Weather",
      size: "m",
      refresh: 900,
      config: { place: "Sollentuna", latitude: 59.428, longitude: 17.951, timeZone: "Europe/Stockholm" },
    },
    {
      id: "stocks",
      type: "stocks",
      title: "Aktier",
      size: "m",
      refresh: 300,
      config: { symbols: [{ symbol: "TELIA.ST", name: "Telia" }, { symbol: "^OMX", name: "OMXS30" }] },
    },
    { id: "power", type: "power", title: "Elpris", size: "m", refresh: 900, config: { area: "SE3" } },
    { id: "calendar", type: "calendar", title: "Agenda", size: "m", refresh: 300, config: { days: 7, max: 8 } },
    {
      id: "home",
      type: "home",
      title: "Home",
      size: "wide",
      refresh: 10,
      config: {
        entities: [
          "light.living_room",
          "light.kitchen",
          "light.bedroom",
          "switch.coffee_machine",
          "lock.front_door",
          "cover.living_room_blinds",
          "climate.home",
          "sensor.outdoor_temperature",
          "sensor.power_usage",
        ],
      },
    },
    {
      id: "news",
      type: "news",
      title: "Headlines",
      size: "wide",
      refresh: 900,
      config: {
        max: 8,
        feeds: [
          { name: "SVT", url: "https://www.svt.se/rss.xml" },
          { name: "BBC", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
          { name: "Hacker News", url: "https://hnrss.org/frontpage" },
        ],
      },
    },
  ],

  actions: [
    { id: "good-night", type: "ha-service", label: "Good night", icon: "🌙", config: { service: "scene.turn_on", data: { entity_id: "scene.good_night" } } },
    { id: "movie", type: "ha-service", label: "Movie time", icon: "🎬", config: { service: "scene.turn_on", data: { entity_id: "scene.movie" } } },
    { id: "lights-off", type: "ha-service", label: "All lights off", icon: "💡", config: { service: "light.turn_off", data: { entity_id: "all" } } },
    // Example webhook (uncomment and set MY_WEBHOOK_URL in .env.local):
    // { id: "ping", type: "webhook", label: "Run my script", icon: "⚡", confirm: true, config: { url: "${MY_WEBHOOK_URL}" } },
  ],
};

export default dashboard;
