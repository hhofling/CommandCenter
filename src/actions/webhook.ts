import type { ActionPlugin } from "@/lib/types";

/** Hit any URL: IFTTT, Zapier, n8n, Home Assistant webhooks, your own scripts. */
export interface WebhookConfig {
  url: string;
  method?: "GET" | "POST";
  body?: unknown;
  headers?: Record<string, string>;
}

/** Replace ${VAR} with environment variables so secrets stay out of config. */
const expand = (s: string) => s.replace(/\$\{(\w+)\}/g, (_, k) => process.env[k] ?? "");

export const webhook: ActionPlugin<WebhookConfig> = {
  type: "webhook",
  async run({ url, method = "POST", body, headers = {} }) {
    const res = await fetch(expand(url), {
      method,
      headers: { "Content-Type": "application/json", ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k, expand(v)])) },
      body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
    });
    return { ok: res.ok, message: `${res.status} ${res.statusText}` };
  },
};
