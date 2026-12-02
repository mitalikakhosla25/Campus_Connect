# CampusConnect Web App

React 19 + Vite frontend for **CampusConnect**, featuring an interactive Campus Events Hub, Organizer Studio, Light/Dark theming, and the ML Placement Readiness Lab.

## Highlights

- **Events Hub (`/`)**: Hero spotlight, clickable bento stats, real-time search & multi-filter toolbar, capacity progress bars, toast notifications, and automatic demo fallback if the API is unreachable.
- **Event Details (`/events/:id`)**: Full schedule breakdown, live seat meter, RSVP controls, and admin deletion confirmation modal.
- **Organizer Studio (`/create`)**: Admin-only event publisher with a real-time card preview.
- **Placement Lab (`/predict`)**: Interactive range sliders, student presets, animated probability gauge, and session run history.
- **Auth (`/login`, `/register`)**: Split-layout student/admin authentication with password visibility toggles.

## Local Development

```bash
npm install
npm run dev
```

Other scripts:
- `npm run lint` — Run ESLint checks
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

## Environment Variables

Configure at build time (see `.env.example`):

- `VITE_API_URL` — Express API base URL (default: `http://localhost:3001`)
- `VITE_ML_URL` — FastAPI ML service base URL (default: `http://localhost:8000`)

## SPA Routing & Hosting

- `vercel.json` and `public/_redirects` handle client-side route rewrites (`/events/:id`, `/predict`, `/create`, `/login`, `/register`).
- `nginx.conf` + `Dockerfile` package the static `dist/` output for containerized hosting.
