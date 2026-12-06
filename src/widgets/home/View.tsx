"use client";
import { useState } from "react";
import type { WidgetViewProps } from "@/lib/types";
import type { HomeData, HomeTile } from "./load";

const ICONS: Record<string, string> = {
  light: "💡", switch: "🔌", lock: "🔒", cover: "🪟", climate: "🌡️", sensor: "📟", fan: "🌀", scene: "✨", script: "▶️",
};

function stateText(t: HomeTile) {
  return t.detail ?? t.state;
}

export function HomeView({ data, command }: WidgetViewProps<HomeData>) {
  const [busy, setBusy] = useState<string | null>(null);

  async function tap(t: HomeTile) {
    if (!t.controllable || busy) return;
    if (t.domain === "lock" && t.state === "locked" && !confirm(`Unlock ${t.name}?`)) return;
    setBusy(t.id);
    try {
      await command({ entityId: t.id });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      {data.demo && <div className="badge">Demo house: set HA_URL and HA_TOKEN</div>}
      <div className="tiles">
        {data.tiles.map((t) => (
          <button
            key={t.id}
            className={`tile ${t.active ? "on" : ""} ${t.controllable ? "" : "readonly"}`}
            onClick={() => tap(t)}
            disabled={!t.controllable || busy === t.id}
            title={t.id}
          >
            <span className="tile-icon">{t.domain === "lock" && t.state === "unlocked" ? "🔓" : ICONS[t.domain] ?? "•"}</span>
            <span className="tile-name">{t.name}</span>
            <span className="tile-state">{busy === t.id ? "…" : stateText(t)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
