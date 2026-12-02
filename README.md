# CampusConnect — Campus Events & Career Readiness Platform

**CampusConnect** is a full-stack student portal combining a real-time **Campus Events Hub** with an interactive **ML Placement Readiness Lab**. Students can discover club activities, track live seat availability, RSVP in one click, and test career-readiness scenarios against a live machine learning microservice.

---

## Live Deployments

| Service | Platform | Live URL | Useful Endpoints |
| :--- | :--- | :--- | :--- |
| **Frontend Web App** | Vercel | https://campusconnect-kohl-two.vercel.app/ | `/`, `/predict`, `/login`, `/register` |
| **Backend API Service** | Render (Node.js) | https://campus-connect-9u2q.onrender.com/ | `/health`, `/events`, `/auth/login` |
| **Backend ML Service** | Render (Docker / FastAPI) | https://campus-connect-1-gvuw.onrender.com/ | `/health`, `/docs`, `/predict` |

> **Note:** Backend services run on Render's free tier and may take ~20–40 seconds to wake up on the first request after inactivity.

---

## Key Features

### Interactive Events Hub (`campus-connect/`)
- **Hero Spotlight & Bento Metrics:** Highlights the next upcoming event alongside clickable summary cards (`Total Campus Events`, `Matching Filter`, `Open Seats Available`, `My RSVPs`).
- **Smart Discovery Toolbar:** Real-time search by event title or organizing club, category chips (`All`, `Tech`, `Cultural`, `Sports`) with live counts, sorting (`Date`, `Most Popular`, `Most Seats Left`, `Title A–Z`), and `Open Seats Only` / `My RSVPs` toggles.
- **Live Capacity & One-Click RSVP:** Visual seat-fill progress bars, shareable event links, instant RSVP/cancel synced with PostgreSQL when signed in, and automatic **Interactive Preview Mode** fallback if the backend is offline.
- **Organizer Studio (`/create`):** Admin-only event creation workspace with a live-updating event card preview.
- **Light & Dark Theme:** Persistent theme toggle, responsive mobile navigation drawer, and toast notifications.

### ML Placement Readiness Lab (`/predict`)
- **Interactive Simulator:** Synchronized range sliders and numeric inputs for `CGPA`, `Internships`, `Projects`, and `Coding Score`, plus one-click student profile presets (`Freshman Explorer`, `Balanced Builder`, `Placement Ready`).
- **Live Readiness Gauge:** Animated SVG probability ring, model version indicator, input strength breakdown bars, and session prediction run history.

### Backend REST API (`campus-connect-api/`)
- **Express 5 + PostgreSQL:** REST endpoints for event listings, search/category filtering, pagination, user registration/login, and RSVP tracking.
- **Security & Reliability:** JWT authentication, `student` / `admin` role guards, Helmet headers, login rate limiting, response caching, and Vitest + Supertest test suite.

### ML Placement Microservice (`ml-service/`)
- **FastAPI + scikit-learn:** Serves trained placement-readiness models (`v1` Logistic Regression, `v2` Random Forest) with `/predict`, `/predict/batch`, `/model-info`, optional shadow scoring, and JSONL inference logging.

---

## Project Architecture

| Directory | Stack | Responsibility |
| :--- | :--- | :--- |
| `campus-connect/` | React 19, Vite, Lucide Icons | Student & admin SPA frontend |
| `campus-connect-api/` | Node.js, Express 5, PostgreSQL (`pg`) | Auth, events CRUD, and RSVP persistence |
| `ml-service/` | Python 3.12, FastAPI, scikit-learn | Placement probability inference API |
| `docker-compose.yml` | Docker Compose | 5-container local stack (`db`, `redis`, `api`, `ml`, `web`) |

---

## Local Setup

### Option 1: Run Full Stack with Docker

```bash
docker compose up -d --build
```

- **Frontend:** http://localhost:8080 (Placement Lab: http://localhost:8080/predict)
- **Express API:** http://localhost:3002/health
- **ML Swagger Docs:** http://localhost:8000/docs

### Option 2: Run Services Individually

**1. Frontend (`campus-connect`)**
```bash
cd campus-connect
npm install
npm run dev
```

**2. Backend API (`campus-connect-api`)**
```bash
cd campus-connect-api
npm install
node db/run.js db/schema.sql
node db/run.js db/seed.sql
npm run dev
```

**3. ML Service (`ml-service`)**
```bash
cd ml-service
pip install -r requirements-dev.txt
python train.py
uvicorn main:app --reload --port 8000
```

---

## Environment Variables

- **Frontend (`campus-connect/.env`):** `VITE_API_URL`, `VITE_ML_URL`
- **API (`campus-connect-api/.env`):** `DATABASE_URL`, `JWT_SECRET`, `PORT`
- **ML Service (`ml-service/.env`):** `MODEL_VERSION`, `SHADOW_VERSION`, `CORS_ORIGINS`, `PREDICTION_LOG`
