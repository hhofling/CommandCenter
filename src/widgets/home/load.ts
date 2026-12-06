import { callService, getStates, haConfigured } from "@/integrations/homeassistant";
import type { WidgetPlugin } from "@/lib/types";

export interface HomeConfig { entities: string[] }

export interface HomeTile {
  id: string;
  name: string;
  domain: string;
  state: string;
  /** Short human-readable value, e.g. "21°C" or "642 W". */
  detail?: string;
  controllable: boolean;
  active: boolean;
}

export interface HomeData { demo: boolean; tiles: HomeTile[] }

const CONTROLLABLE = new Set(["light", "switch", "fan", "lock", "cover", "scene", "script", "input_boolean"]);
const ACTIVE = new Set(["on", "unlocked", "open", "opening", "heat", "cool", "playing"]);

/** Which service a tap triggers, per domain. */
function tapService(domain: string, state: string): string {
  switch (domain) {
    case "lock": return state === "locked" ? "unlock" : "lock";
    case "cover": return state === "open" ? "close_cover" : "open_cover";
    case "scene":
    case "script": return "turn_on";
    default: return "toggle";
  }
}

export const home: WidgetPlugin<HomeConfig, HomeData> = {
  type: "home",
  async load({ entities }) {
    const states = await getStates(entities);
    return {
      demo: !haConfigured(),
      tiles: states.map((e) => {
        const domain = e.entity_id.split(".")[0];
        const a = e.attributes;
        let detail: string | undefined;
        if (domain === "sensor") detail = `${e.state}${a.unit_of_measurement ? " " + a.unit_of_measurement : ""}`;
        else if (domain === "climate") detail = `${a.current_temperature ?? "?"}° → ${a.temperature ?? "?"}°`;
        return {
          id: e.entity_id,
          name: a.friendly_name ?? e.entity_id,
          domain,
          state: e.state,
          detail,
          controllable: CONTROLLABLE.has(domain),
          active: ACTIVE.has(e.state),
        };
      }),
    };
  },
  async command({ entities }, payload) {
    const { entityId } = payload as { entityId: string };
    // Only entities listed in the config can be controlled from the browser.
    if (!entities.includes(entityId)) throw new Error(`Entity not allowed: ${entityId}`);
    const domain = entityId.split(".")[0];
    if (!CONTROLLABLE.has(domain)) throw new Error(`Not controllable: ${entityId}`);
    const [current] = await getStates([entityId]);
    await callService(domain, tapService(domain, current?.state ?? ""), { entity_id: entityId });
    return { ok: true };
  },
};
