import { callService } from "@/integrations/homeassistant";
import type { ActionPlugin } from "@/lib/types";

/** Call any Home Assistant service, e.g. scene.turn_on or script.turn_on. */
export interface HAServiceConfig { service: string; data?: Record<string, unknown> }

export const haService: ActionPlugin<HAServiceConfig> = {
  type: "ha-service",
  async run({ service, data }) {
    const [domain, name] = service.split(".");
    await callService(domain, name, data);
    return { ok: true, message: `Ran ${service}` };
  },
};
