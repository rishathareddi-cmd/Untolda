# Human Stories — Privacy-first MVP

A starter full-stack application for adults (18+) to publish written real-life stories.
It intentionally excludes photos, videos, voice uploads, direct messages, public follower counts,
and advertising trackers.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL + Prisma
- Password hashing: Argon2id
- Authentication: server-side sessions in PostgreSQL

## Important
This is a development starter, not a production security certification. Before inviting real users,
arrange an independent security/privacy review, configure HTTPS, backups and key management, and
complete applicable legal review. Public stories are readable by the public; encryption at rest does
not make them secret from the service operator. Anonymous mode hides the author's account identity
from ordinary public API responses, but cannot guarantee anonymity if the story itself identifies them.

## Requirements
- Node.js 20+
- PostgreSQL 15+

## Setup

### 1. Database
Create a PostgreSQL database, for example `human_stories`.

### 2. Backend
```bash
cd server
cp .env.example .env
# Set DATABASE_URL, SESSION_SECRET and CLIENT_ORIGIN in .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### 3. Frontend
In another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL, normally http://localhost:5173.

For local development, set `CLIENT_ORIGIN=http://localhost:5173`.
For deployment, use HTTPS and set the exact production origin. Never use wildcard CORS.

## MVP functionality
- Adult age eligibility confirmation (18+)
- Registration and login
- Secure, HttpOnly, SameSite session cookie
- Written stories with public or draft visibility
- Anonymous or display-name attribution
- Story categories and discovery
- Supportive responses
- Owner-only draft access and story deletion
- Reporting endpoint

## Privacy decisions
- No public email or internal user IDs.
- Anonymous story responses omit author IDs and display names.
- Drafts are returned only to their owner.
- No photos/videos/audio in this MVP.
- No direct messaging.
- No advertising or third-party analytics.

## Before production
Add and test: CSRF token protection (or a rigorously tested same-origin architecture), email verification,
password reset, account deletion workflow including backups, moderation console, abuse escalation,
content retention policy, audit logging with redaction, automated dependency scanning, penetration tests,
and privacy/legal review. Configure secure secrets and HTTPS at the hosting layer.
