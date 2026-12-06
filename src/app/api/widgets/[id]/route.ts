import dashboard from "@config/dashboard";
import { widgetPlugins } from "@/widgets/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const instance = dashboard.widgets.find((w) => w.id === id);
  const plugin = instance && widgetPlugins[instance.type];
  if (!instance || !plugin) return Response.json({ error: "Unknown widget" }, { status: 404 });
  try {
    return Response.json({ data: await plugin.load(instance.config ?? {}) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
