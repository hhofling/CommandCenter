/** Shared plugin contracts. A widget = server loader + client view; an action = server runner. */

export type WidgetSize = "s" | "m" | "l" | "wide";

/** One widget placed on the dashboard (see config/dashboard.ts). */
export interface WidgetInstance<C = Record<string, unknown>> {
  id: string;
  type: string;
  title: string;
  size?: WidgetSize;
  /** Seconds between refreshes. 0 = load once. */
  refresh?: number;
  config?: C;
}

/** One button in the action bar. */
export interface ActionInstance<C = Record<string, unknown>> {
  id: string;
  type: string;
  label: string;
  icon?: string;
  /** Ask before running (e.g. unlocking doors). */
  confirm?: boolean;
  config?: C;
}

export interface DashboardConfig {
  title: string;
  widgets: WidgetInstance[];
  actions: ActionInstance[];
}

/** Server side of a widget: fetch data, and optionally handle commands from its view. */
export interface WidgetPlugin<C = any, D = any> {
  type: string;
  load(config: C): Promise<D>;
  command?(config: C, payload: unknown): Promise<unknown>;
}

/** Server side of an action. */
export interface ActionPlugin<C = any> {
  type: string;
  run(config: C): Promise<{ ok: boolean; message?: string }>;
}

/** Props every client view receives. */
export interface WidgetViewProps<D = any> {
  data: D;
  /** Send a command to the widget's server plugin, then reload its data. */
  command: (payload: unknown) => Promise<void>;
}
