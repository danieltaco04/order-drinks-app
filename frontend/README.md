# Frontend – Drink Ordering

The web app for the drink ordering app. Guests pick drinks and send an order from their phone; bartenders log in to a live order board. Text is available in English, Spanish and German.

Built with React 19, TypeScript, Vite, Tailwind CSS and i18next. It needs the API in [`../backend`](../backend/README.md) to be running.

To run the frontend and backend together, use `../dev.sh` (see the [main README](../README.md)). To run the frontend on its own:

## Setup

You need Node.js 18 or newer.

```bash
npm install
cp .env.example .env    # points to http://localhost:8000
npm run dev
```

Then open http://localhost:5173.

## Pages

| Address | Page |
| --- | --- |
| `/` | Welcome page |
| `/main` | Menu, table details and the order basket |
| `/confirm` | Order confirmation, with "Order the same again" |
| `/bartender` | Staff login and live order board (refreshes every 10 seconds) |

## Files

```
src/
  api.ts                 API client (server address, login header) and token storage
  i18n.ts                sets up translations from ../shared/translations.ts
  index.css              Tailwind and the shared classes: btn-*, card, input, chip-*
  components/            Header, DrinkCard, QuantityStepper
  pages/                 one file per page
```

The drink menu and all text live in [`../shared/`](../shared), so the phone app in `../mobile` uses the same ones.

## Changing the menu

1. Add or edit the drink in `../shared/drinks.ts`, giving it a `key`, a `name`, a `category` (`cocktail` or `shot`), an `emoji` and two background `colors`.
   - Add `hasVirgin: true` to offer an alcohol-free version.
   - Add `variants` to let guests choose between versions, as the Signature G&T does.
2. Add its description and ingredients under `drinks.<key>` in `../shared/translations.ts`, for all three languages.

Drinks show an emoji on a colour gradient as placeholder art. To use a photo instead, set `image` on the drink to a full image URL (one URL works in both the website and the phone app).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server (add `-- --host` to open it from other devices) |
| `npm run build` | Check types and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Configuration

| Variable | Default | What it does |
| --- | --- | --- |
| `VITE_API_BASE` | `http://localhost:8000` | Address of the backend |

When you deploy, set `VITE_API_BASE` to the backend's URL, and add the frontend's URL to the backend's `ALLOWED_ORIGINS`.
