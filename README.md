# Command Center

A personal dashboard: the highlights you care about at a glance, plus buttons to control your smart home and trigger actions.

Runs out of the box in **demo mode** (fake house, sample calendar). Add your own keys to make it real.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: fill in Home Assistant, calendar, password
npm run dev                  # http://localhost:3000
```

For an always-on wall tablet or home server: `npm run build && npm start`.

## What's in v1

| Widget     | Source                                   | Needs                         |
|------------|------------------------------------------|-------------------------------|
| `clock`    | Browser                                  | nothing                       |
| `weather`  | [Open-Meteo](https://open-meteo.com)     | nothing (set lat/lon)         |
| `calendar` | Any ICS link (Google, Outlook, iCloud)   | `CALENDAR_ICS_URL`            |
| `news`     | Any RSS/Atom feeds                       | feed URLs in config           |
| `stocks`   | Yahoo Finance (delayed), with sparkline  | symbols in config, e.g. `TELIA.ST` |
| `power`    | [elprisetjustnu.se](https://www.elprisetjustnu.se) spot prices | price area (SE1–SE4) |
| `home`     | Home Assistant entities, tap to control  | `HA_URL`, `HA_TOKEN`          |

| Action       | Does                                                        |
|--------------|-------------------------------------------------------------|
| `ha-service` | Calls any Home Assistant service (scenes, scripts, lights)  |
| `webhook`    | Hits any URL (IFTTT, n8n, Zapier, your own scripts)         |

## Configure

Everything you see is defined in [`config/dashboard.ts`](config/dashboard.ts): which widgets, in what order, their size and refresh rate, and the action buttons. Secrets go in `.env.local`; in webhook configs you can reference them as `${VAR_NAME}`.

## Add your own widget

1. `src/widgets/<name>/load.ts`: export a `WidgetPlugin` with `load(config)` (runs on the server, can use secrets) and optionally `command(config, payload)` for controls.
2. `src/widgets/<name>/View.tsx`: a client component receiving `{ data, command }`.
3. Register them in `src/widgets/server.ts` and `src/widgets/views.tsx`, then add an instance to `config/dashboard.ts`.

Actions work the same way: implement `ActionPlugin.run(config)` in `src/actions/` and register it in `src/actions/server.ts`.

## Security

- Widget and action configs stay on the server; the browser only gets ids and labels.
- The `home` widget can only control entities listed in its config.
- Unlocking a lock asks for confirmation. Actions can set `confirm: true`.
- If the dashboard is reachable outside your home network, set `DASHBOARD_USER` / `DASHBOARD_PASSWORD` (HTTP basic auth), or put it behind Tailscale / Cloudflare Access.
