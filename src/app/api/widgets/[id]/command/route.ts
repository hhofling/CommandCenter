import dashboard from "@config/dashboard";
import { widgetPlugins } from "@/widgets/server";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const instance = dashboard.widgets.find((w) => w.id === id);
  const plugin = instance && widgetPlugins[instance.type];
  if (!instance || !plugin?.command) return Response.json({ error: "Unknown widget command" }, { status: 404 });
  try {
    return Response.json({ result: await plugin.command(instance.config ?? {}, await req.json()) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
