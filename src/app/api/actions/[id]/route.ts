import dashboard from "@config/dashboard";
import { actionPlugins } from "@/actions/server";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const instance = dashboard.actions.find((a) => a.id === id);
  const plugin = instance && actionPlugins[instance.type];
  if (!instance || !plugin) return Response.json({ ok: false, message: "Unknown action" }, { status: 404 });
  try {
    return Response.json(await plugin.run(instance.config ?? {}));
  } catch (e) {
    return Response.json({ ok: false, message: (e as Error).message }, { status: 502 });
  }
}
