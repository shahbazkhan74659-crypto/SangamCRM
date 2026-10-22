# Sangam CRM — Vue Frontend

Vue 3 port of the React redesign in `../SangamCRMRedesign`. Frontend-only: every list and record is generated
from seeded mock data, so the UI is identical across reloads. No backend, no database.

## Stack

- Vue 3 (`<script setup>`, plain JS in components) + Vite 8
- `vue-router` for routing, one list route and one `/:recordId` detail route per sidebar module
- `ag-grid-community` / `ag-grid-vue3` for list-view grids
- Plain CSS carried over unchanged from the React version, linked per component via `<style src>`
- FontAwesome + Google Material Symbols (loaded in `index.html`)

## Layout

- `src/App.vue` — header, dashboard subheader, sidebar, footer, `<RouterView>`
- `src/router/index.ts` — routes generated from `src/data/sidebarModules.js`
- `src/components/` — Dashboard, ModuleListPage (+ `cells/` ag-Grid renderers), DetailPage (+ `Dp*` parts),
  AdminPanel, ScorecardConfig, DashboardSettings, skeletons
- `src/data/` — mock data and per-module configs (unchanged from the React project)

## Scripts

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview
```

## Deploying

`netlify.toml` sets `npm run build` / `dist` and the SPA fallback redirect needed for client-side routes.
