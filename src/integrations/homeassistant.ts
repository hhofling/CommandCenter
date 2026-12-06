/**
 * Minimal Home Assistant REST client. Falls back to an in-memory demo house
 * when HA_URL / HA_TOKEN are not set, so the UI works out of the box.
 */

export interface HAEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
}

const url = () => process.env.HA_URL?.replace(/\/$/, "");
const token = () => process.env.HA_TOKEN;
export const haConfigured = () => Boolean(url() && token());

async function ha<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${url()}/api${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Home Assistant ${path}: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

// ---- demo house -------------------------------------------------------------
const demo = new Map<string, HAEntity>(
  (
    [
      ["light.living_room", "on", { friendly_name: "Living room", brightness: 180 }],
      ["light.kitchen", "off", { friendly_name: "Kitchen" }],
      ["light.bedroom", "off", { friendly_name: "Bedroom" }],
      ["switch.coffee_machine", "off", { friendly_name: "Coffee machine" }],
      ["climate.home", "heat", { friendly_name: "Thermostat", current_temperature: 20.5, temperature: 21 }],
      ["lock.front_door", "locked", { friendly_name: "Front door" }],
      ["cover.living_room_blinds", "open", { friendly_name: "Living room blinds" }],
      ["sensor.outdoor_temperature", "3.4", { friendly_name: "Outdoor", unit_of_measurement: "°C" }],
      ["sensor.power_usage", "642", { friendly_name: "Power now", unit_of_measurement: "W" }],
      ["scene.good_night", "scening", { friendly_name: "Good night" }],
      ["scene.movie", "scening", { friendly_name: "Movie time" }],
    ] as const
  ).map(([id, state, attributes]) => [id, { entity_id: id, state, attributes: { ...attributes } }])
);

function demoService(domain: string, service: string, entityId?: string) {
  const ids =
    entityId === "all"
      ? [...demo.keys()].filter((id) => id.startsWith(domain + "."))
      : entityId ? [entityId] : [];
  if (domain === "scene" && entityId === "scene.good_night") {
    for (const e of demo.values()) {
      if (e.entity_id.startsWith("light.") || e.entity_id.startsWith("switch.")) e.state = "off";
    }
    demo.get("lock.front_door")!.state = "locked";
    demo.get("cover.living_room_blinds")!.state = "closed";
    return;
  }
  for (const id of ids) {
    const e = demo.get(id);
    if (!e) continue;
    const map: Record<string, string> = {
      turn_on: "on", turn_off: "off", lock: "locked", unlock: "unlocked",
      open_cover: "open", close_cover: "closed",
    };
    if (service === "toggle") e.state = e.state === "on" ? "off" : "on";
    else if (map[service]) e.state = map[service];
  }
}
// -----------------------------------------------------------------------------

export async function getStates(entityIds: string[]): Promise<HAEntity[]> {
  if (!haConfigured()) return entityIds.map((id) => demo.get(id)).filter(Boolean) as HAEntity[];
  const all = await ha<HAEntity[]>("/states");
  const byId = new Map(all.map((e) => [e.entity_id, e]));
  return entityIds.map((id) => byId.get(id)).filter(Boolean) as HAEntity[];
}

export async function callService(
  domain: string,
  service: string,
  data: Record<string, unknown> = {}
): Promise<void> {
  if (!haConfigured()) return demoService(domain, service, data.entity_id as string | undefined);
  await ha(`/services/${domain}/${service}`, { method: "POST", body: JSON.stringify(data) });
}
