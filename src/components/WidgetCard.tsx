"use client";
import { useCallback, useEffect, useState } from "react";
import type { WidgetInstance } from "@/lib/types";
import { widgetViews } from "@/widgets/views";

export function WidgetCard({ widget }: { widget: WidgetInstance }) {
  const [data, setData] = useState<unknown>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/widgets/${widget.id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? res.statusText);
      setData(json.data);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [widget.id]);

  useEffect(() => {
    load();
    if (!widget.refresh) return;
    const t = setInterval(load, widget.refresh * 1000);
    return () => clearInterval(t);
  }, [load, widget.refresh]);

  const command = useCallback(
    async (payload: unknown) => {
      const res = await fetch(`/api/widgets/${widget.id}/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) setError((await res.json()).error ?? "Command failed");
      await load();
    },
    [widget.id, load]
  );

  const View = widgetViews[widget.type];
  return (
    <section className={`card size-${widget.size ?? "m"}`}>
      <h2>{widget.title}</h2>
      {error && <div className="error">⚠️ {error}</div>}
      {!View ? (
        <div className="error">Unknown widget type “{widget.type}”</div>
      ) : data === undefined ? (
        !error && <div className="muted">Loading…</div>
      ) : (
        <View data={data} command={command} />
      )}
    </section>
  );
}
