# Portfolio deployment

IndoreJobs is a portfolio demonstration. Deploy it from the `main` branch of `pappu2b1/Indore-Job-Portal` using only the default URLs supplied by MongoDB Atlas, Render, and Vercel. No custom domain or DNS configuration is required.

## 1. MongoDB Atlas

1. Create a free Atlas cluster and a database user with access to the demo database.
2. Allow network access from the Render service according to the current Atlas and Render guidance.
3. Copy the Atlas connection string for use as Render's `MONGODB_URI`. Keep it out of Git and local documentation.
4. Do not run the seed automatically at service startup. Seed once, intentionally, after both services are configured.

## 2. Render backend

Create a **Web Service** with these settings:

| Setting | Value |
| --- | --- |
| Repository | `pappu2b1/Indore-Job-Portal` |
| Branch | `main` |
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Set these Render environment variables:

| Variable | Required value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas connection string |
| `JWT_SECRET` | Long random production/demo secret |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Exact Vercel-provided frontend URL; set after the frontend is created |

Render supplies `PORT`; do not hardcode it. `MAX_FILE_SIZE`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are optional for the current demo because no active route depends on them. If configured later, keep their values only in Render.

The API binds to `0.0.0.0`, refuses to start in production without `MONGODB_URI` or `JWT_SECRET`, and exits if the Atlas connection fails. CORS accepts the exact `CLIENT_URL`; it is not configured with a wildcard.

## 3. Vercel frontend

Import the same repository into Vercel with these settings:

| Setting | Value |
| --- | --- |
| Repository | `pappu2b1/Indore-Job-Portal` |
| Production Branch | `main` |
| Root Directory | `frontend` |
| Framework Preset | Vite (auto-detected) |
| Install Command | `npm install` (default) |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Set this Vercel environment variable for Production and Preview as appropriate:

```text
VITE_API_BASE_URL=https://<render-service>.onrender.com/api
```

Replace the placeholder with the default Render service URL. Do not put it in source control. `frontend/vercel.json` rewrites application routes to `index.html`, so React Router pages continue to work after a browser refresh.

## 4. Deployment order

1. Create the MongoDB Atlas database and credentials.
2. Create the Render backend with the settings above.
3. Obtain the default Render service URL.
4. Create the Vercel frontend and set `VITE_API_BASE_URL` to the Render URL plus `/api`.
5. Obtain the default Vercel frontend URL.
6. Set Render's `CLIENT_URL` to that exact Vercel URL.
7. Redeploy or restart the backend so it reads the final environment configuration.
8. Seed the Atlas demo database once from an environment where `MONGODB_URI` is explicitly set:

   ```powershell
   npm run seed --prefix backend
   ```

9. Verify the live homepage, jobs, companies, job details, login, applications, employer dashboard, `/api/health`, and `/api/version`.

The seed command preserves the approved portfolio dataset: 10 fictional companies, 20 demo jobs, two demo users, and one sample application. Never point the seed command at a database containing real data.
