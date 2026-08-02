# API Documentation

All responses use `{ success, message, data }`. Health: `GET /api/health`; version: `GET /api/version`.

Auth: `POST /api/auth/register`, `POST /api/auth/login`.
Jobs: `GET /api/jobs`, `GET /api/jobs/:slug`, `POST /api/jobs` (employer/admin).
Applications: `GET /api/applications` (authenticated), `POST /api/applications` (jobseeker). Use `Authorization: Bearer <token>`.
