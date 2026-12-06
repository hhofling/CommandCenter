import dashboard from "@config/dashboard";
import { ActionBar } from "@/components/ActionBar";
import { WidgetCard } from "@/components/WidgetCard";

export const dynamic = "force-dynamic";

export default function Page() {
  // Widget configs stay on the server; the browser only gets what it needs to render.
  const widgets = dashboard.widgets.map(({ id, type, title, size, refresh }) => ({ id, type, title, size, refresh }));
  const actions = dashboard.actions.map(({ id, label, icon, confirm }) => ({ id, label, icon, confirm }));
  return (
    <main>
      <header className="top">
        <h1>{dashboard.title}</h1>
        <ActionBar actions={actions} />
      </header>
      <div className="grid">
        {widgets.map((w) => (
          <WidgetCard key={w.id} widget={w} />
        ))}
      </div>
    </main>
  );
}
