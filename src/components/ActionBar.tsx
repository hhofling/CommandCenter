"use client";
import { useState } from "react";
import type { ActionInstance } from "@/lib/types";

type PublicAction = Pick<ActionInstance, "id" | "label" | "icon" | "confirm">;

export function ActionBar({ actions }: { actions: PublicAction[] }) {
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function run(a: PublicAction) {
    if (a.confirm && !confirm(`Run “${a.label}”?`)) return;
    setBusy(a.id);
    try {
      const res = await fetch(`/api/actions/${a.id}`, { method: "POST" });
      const json = await res.json();
      setStatus({ ok: json.ok, text: `${a.label}: ${json.ok ? "done" : json.message ?? "failed"}` });
    } catch (e) {
      setStatus({ ok: false, text: `${a.label}: ${(e as Error).message}` });
    } finally {
      setBusy(null);
      setTimeout(() => setStatus(null), 4000);
    }
  }

  return (
    <div className="actions">
      {actions.map((a) => (
        <button key={a.id} className="action" onClick={() => run(a)} disabled={busy === a.id}>
          <span>{a.icon}</span> {a.label}
        </button>
      ))}
      {status && <span className={`toast ${status.ok ? "ok" : "fail"}`}>{status.text}</span>}
    </div>
  );
}
