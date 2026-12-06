# Deployment checklist

This application serves the website and API from the same Express process, which avoids cross-origin configuration for the recommended single-service deployment.

## Before launch

- [ ] Use Node.js 20+ and a managed MySQL 8-compatible database.
- [ ] Run `database/schema.sql` against the production database.
- [ ] Create a dedicated database user; grant only required `SELECT` access on `projects` and `skills`, and `INSERT` on `messages`. Restrict access to `certifications` as needed. Do not use the MySQL root account for the app.
- [ ] Set `NODE_ENV=production`, `PORT` (normally injected by hosting), `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_CONNECTION_LIMIT` as host-provided secrets/environment values.
- [ ] Set `CORS_ORIGINS` to exact frontend origins only if serving the frontend from a separate domain. For a same-origin Express deployment, leave it empty. Never use wildcard origins with credentialed requests.
- [ ] Use HTTPS, validate the deployed `/api/health`, `/api/projects`, and `/api/skills` endpoints, then submit a test contact message and verify it in the database.
- [ ] Check that server logs contain no secrets and that `.env` is not committed.
- [ ] Test mobile navigation, all anchors, form validation, reduced-motion mode, keyboard access, and layouts at mobile/tablet/desktop widths.
- [ ] Add actual social/project/certificate links, a real profile photo and a resume only when supplied. Confirm no placeholder destinations remain.
- [ ] Configure backups, database retention and monitoring with the chosen providers.

## Hosting approach

Use one Node.js-capable application host for this repository and a separate managed MySQL provider. Examples include Render, Railway, Fly.io, or another Node-compatible host for the app and a MySQL-compatible managed database from a provider such as Railway, Aiven, DigitalOcean, or a cloud provider. Availability, pricing, trial credits, sleep/idle behavior, storage and free tiers change frequently; confirm current plan limits, outbound networking, backup policy, region and database connection limits before choosing. Do not assume a permanent free production database is available.

The easiest setup is to deploy the entire repository as one Node web service (`npm install`, start command `npm start`) so the Express server serves `public/` and `/api` together. If a separate static frontend host is preferred, configure its API base URL in `public/app.js` and set `CORS_ORIGINS` on the API server to the exact static-site origin; this code currently uses same-origin relative API paths and needs that change before split deployment.

## Generic deployment flow

1. Push this repository to GitHub and connect the repository to the selected Node.js host.
2. Provision MySQL and note its private host, port, database name, user and password. Run the schema SQL using the provider's secure database console/connection.
3. Set the required environment variables in the application host's secret settings. Never put credentials in frontend files or GitHub.
4. Deploy the application using `npm install` and `npm start`; configure the platform health check to `/api/health` if supported.
5. Ensure the app can reach the database over the provider's private network or approved allowlist. Do not expose MySQL publicly unless necessary and secured.
6. Attach HTTPS and a domain if desired. If the frontend is hosted separately, set the exact CORS origin and update API URL configuration first.
7. Verify projects and skills load from MySQL, contact form success/error states behave correctly, and the message is persisted. Review logs and test from a private browser session.

## Recommended production checks

```text
GET  https://your-domain.example/api/health
GET  https://your-domain.example/api/projects
GET  https://your-domain.example/api/skills
POST https://your-domain.example/api/contact
```

A successful health response includes `{ "status": "ok", "database": "connected" }`. A deployment is not considered live until it has actually been deployed and tested against its production database.
