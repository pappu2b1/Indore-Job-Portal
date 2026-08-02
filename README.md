# IndoreJobs

Production-style MERN job portal for verified opportunities in Indore.

## Features
Responsive public job discovery, SEO-ready routes, job seeker and employer flows, JWT authentication, role-aware APIs, duplicate application protection, jobs, companies, applications, and dashboard UI.

## Setup
1. Install Node.js 20+ and MongoDB.
2. Copy `backend.env.example` to `backend/.env` and set a strong JWT secret.
3. Run `npm run install:all` then `npm run dev`.
4. Seed with `npm run seed` when the seed script is configured for your dataset.

Frontend: http://localhost:5173 · API: http://localhost:5000

## Demo roles
Use your own local accounts through registration. Never use real credentials in development.

## Security
Helmet, CORS, rate limiting, bcrypt password hashing, JWT role checks, unique email/application indexes, validation hooks, and production-safe errors are included. Uploads are ignored from Git and kept under `backend/uploads`.
