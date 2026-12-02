# CampusConnect API

Node.js + Express + PostgreSQL REST API powering authentication, event management, and student RSVPs for CampusConnect.

## Endpoints Overview

- `GET /health` — Database connectivity and uptime check
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me` — JWT authentication and current user profile
- `GET /events`, `GET /events/:id` — Public event listing with filtering (`?category=&q=`) and optional pagination (`?page=&limit=`)
- `POST /events`, `PUT /events/:id`, `DELETE /events/:id` — Admin-only event management
- `POST /events/:id/rsvp`, `DELETE /events/:id/rsvp`, `GET /users/me/rsvps` — Authenticated student RSVP management

## Local Setup

```bash
npm install
npm run db:setup
npm run db:seed
npm run dev
```

Run tests with Vitest:

```bash
npm test
```

## Environment Variables

See `.env.example`:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — Secret key for signing JWT access tokens
- `PORT` — HTTP port (defaults to `3001`)
