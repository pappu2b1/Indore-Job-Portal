# Testing checklist

- `npm run check --prefix backend`
- `npm run build --prefix frontend`
- Verify `/api/health` and `/api/version`.
- Register and login as jobseeker/employer.
- Verify role rejection, duplicate application rejection, job filters, and responsive routes.
- Configure MongoDB before testing persistence and seed workflows.
