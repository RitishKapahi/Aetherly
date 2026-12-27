# Aetherly

Weather, with perspective. A React and Express weather dashboard with current conditions, a 15-day forecast and hourly temperature graphs.

## Features

- Automatically detects an approximate city from the visitor's IP.
- Supports city search and optional browser location.
- Keeps the selected city, recent searches, theme and units in browser session storage.
- Displays weather from Open-Meteo and approximate IP location from IPWhois.

IP lookup may be inaccurate with VPNs or mobile networks. If detection fails, search for a city or use device location.

## Local development

Requires Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 4000.

## Commands

```bash
npm run build
npm test
```

## API

- `GET /api/health`
- `GET /api/location/automatic`
- `GET /api/locations/search?q=...`
- `GET /api/weather?latitude=...&longitude=...`
- `GET /api/weather/current`
- `GET /api/weather/forecast`
- `GET /api/recommendations`

## Deployment

The root `vercel.json` routes the Vite client and Express API as Vercel services. Configure optional Open-Meteo settings using the server environment variables in `.env.example`.

Review [Open-Meteo terms](https://open-meteo.com/en/terms) and [IPWhois documentation](https://ipwhois.io/documentation) for provider usage limits and licensing.
