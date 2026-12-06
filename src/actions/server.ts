import "server-only";
import type { ActionPlugin } from "@/lib/types";
import { haService } from "./homeassistant";
import { webhook } from "./webhook";

/** Register new action types here. */
export const actionPlugins: Record<string, ActionPlugin> = Object.fromEntries(
  [haService, webhook].map((p) => [p.type, p])
);
