# CampusConnect — Campus Events & Career Readiness Platform

CampusConnect is a full-stack student portal combining a real-time **Campus Events Hub** with an interactive **ML Placement Readiness Lab**. Students can discover club activities, track live seat availability, RSVP in one click, and test career-readiness scenarios against a live machine learning service.
Frontend : https://campusconnect-kohl-two.vercel.app/
backend : api service : https://campus-connect-9u2q.onrender.com/
## Key Features

- **Interactive Events Hub (`campus-connect/`)**
  - Featured spotlight hero, clickable metric cards, live search (by title or club), category chips (`Tech`, `Cultural`, `Sports`), sorting, and open-seat / personal RSVP filters
  - Live seat-fill progress indicators, 1-click RSVP & cancellation, shareable event links, and an automatic local preview fallback when the backend is offline
  - Light & Dark theme switcher with persistent preference and toast feedback
  - **Organizer Studio** (`/create`) for admins with a live event-card preview
- **Placement Readiness Lab (`/predict`)**
  - Synchronized range sliders and quick student profile presets (`Freshman Explorer`, `Balanced Builder`, `Placement Ready`)
  - Animated SVG probability gauge, input strength breakdown, and recent prediction run comparison
- **REST API (`campus-connect-api/`)**
  - Express 5 + PostgreSQL backend with JWT authentication, role-based access (`student` / `admin`), Redis-ready/in-memory caching, rate limiting, and full Vitest integration tests
- **ML Microservice (`ml-service/`)**
  - FastAPI service scoring student readiness (`cgpa`, `internships`, `projects`, `coding_score`) with model versioning (`v1` / `v2`), optional shadow scoring, and prediction logging

## Architecture

| Directory | Stack | Purpose |
| :--- | :--- | :--- |
| `campus-connect/` | React 19, Vite, Lucide Icons | Interactive student & admin web app |
| `campus-connect-api/` | Node.js, Express, PostgreSQL | Auth, events CRUD, and RSVP persistence |
| `ml-service/` | Python, FastAPI, scikit-learn | Placement probability inference API |
| `docker-compose.yml` | Docker Compose | 5-service local stack (`db`, `redis`, `api`, `ml`, `web`) |

## Quick Start

### Option 1: Full Stack with Docker

```bash
docker compose up -d --build
```

- **Frontend:** http://localhost:8080 (Placement Lab: http://localhost:8080/predict)
- **API Health:** http://localhost:3002/health
- **ML Docs (Swagger):** http://localhost:8000/docs

### Option 2: Run Frontend Locally

```bash
cd campus-connect
npm install
npm run dev
```

When running the frontend standalone without the backend container, the Events Hub automatically enters **Interactive Preview Mode** using sample campus data.

## Environment Configuration

- Frontend (`campus-connect/.env`): `VITE_API_URL`, `VITE_ML_URL`
- API (`campus-connect-api/.env`): `DATABASE_URL`, `JWT_SECRET`, `PORT`
- ML (`ml-service/.env`): `MODEL_VERSION`, `CORS_ORIGINS`, `PREDICTION_LOG`
