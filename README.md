# Syed Haseeb Ismail — Portfolio

A responsive personal portfolio for **Syed Haseeb Ismail**, aspiring full-stack developer and digital content creator in Chennai, India. The site uses semantic HTML, custom CSS and vanilla JavaScript, with an Express API and MySQL-backed projects, skills and contact messages.

> Project links and certificate verification details are intentionally left empty until actual URLs are available. No resume file or profile photograph has been supplied; the interface uses an initials-based visual and offers the resume on request.

## Technology

![HTML5](https://img.shields.io/badge/HTML5-markup-orange) ![CSS3](https://img.shields.io/badge/CSS3-styling-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-frontend%20%26%20backend-yellow) ![Node.js](https://img.shields.io/badge/Node.js-runtime-green) ![Express](https://img.shields.io/badge/Express-API-black) ![MySQL](https://img.shields.io/badge/MySQL-database-blue)

## Features

- Responsive one-page portfolio with accessible mobile navigation.
- Dynamic project and skill content from MySQL through REST endpoints.
- Contact form with server-side validation, parameterized insert query and rate limiting.
- Reduced-motion support, scroll reveals, smooth navigation and back-to-top control.
- Security headers, configurable CORS, environment-based database credentials and basic API error handling.
- Seed SQL for projects, skills and known certifications.

## Quick start

### Requirements

- Node.js 20 or newer and npm.
- MySQL 8+ (or a compatible MySQL service).

### 1. Install and configure

```bash
git clone https://github.com/iitianhaseeb-cyber/SYED-HASEEB-ISMAIL.git
cd SYED-HASEEB-ISMAIL
npm install
cp .env.example .env
```

Edit `.env` with the local MySQL host, user, password, database, and optional CORS origins. Do not commit `.env`.

### 2. Create database and tables

Run `database/schema.sql` as a MySQL user permitted to create the database and tables:

```bash
mysql -u root -p < database/schema.sql
```

For deployments, create a restricted application DB user with only the required `SELECT` and `INSERT` permissions on the app tables. The seed contains sample project, skill and certification entries and can be re-run without duplicating unique entries.

### 3. Start the server

```bash
npm run dev
# or
npm start
```

Open <http://localhost:3000>. The Express server serves both the static site and API from one origin.

## Folder structure

```text
.
├── database/
│   └── schema.sql
├── public/
│   ├── app.js
│   ├── favicon.svg
│   ├── index.html
│   ├── og-image.svg
│   └── styles.css
├── .env.example
├── .gitignore
├── DEPLOYMENT-CHECKLIST.md
├── package.json
├── README.md
└── server.js
```

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Reports server and database availability; returns 503 if DB is unavailable. |
| `GET` | `/api/projects` | Lists featured projects ordered by `sort_order`. |
| `GET` | `/api/skills` | Lists skills and categories. |
| `POST` | `/api/contact` | Validates and stores a contact message. Limited to 5 submissions per IP per 15 minutes. |

Example contact payload:

```json
{
  "name": "Example Visitor",
  "email": "visitor@example.com",
  "subject": "Project enquiry",
  "message": "I would like to discuss a potential project."
}
```

Project/skill administration is deliberately limited to database operations for now; no unauthenticated write endpoints are exposed. A future admin API must add authentication and authorization before enabling CRUD actions.

## Content updates

- Edit project/skill/certification records in MySQL with authorized access. Project fields `live_url`, `github_url`, and `image_url` may remain `NULL` until real assets/links exist.
- To add a resume, provide the actual file and wire its link in the navigation. The current link requests a copy by email instead of pointing to a missing file.
- Add actual certificate images and verification URLs only after receiving them.
- Replace the initials profile artwork with an optimized portrait if desired. Add social links only for accounts you want public.

## Screenshots

_Add desktop and mobile screenshots here after running the site locally._

## Checks

```bash
npm run check
```

This performs JavaScript syntax checks only. Also complete the manual API, browser and responsive checks in `DEPLOYMENT-CHECKLIST.md`; a live MySQL service is required to verify database behavior.

## Future improvements

- Authenticated admin area for managing projects, skills, certifications and messages.
- CSRF / abuse prevention improvements if authentication or cookie sessions are introduced.
- Automated API and accessibility tests.
- Real project screenshots, portfolio-specific social metadata and a downloadable resume.

## Author

**Syed Haseeb Ismail** · Chennai, Tamil Nadu, India  
[GitHub](https://github.com/iitianhaseeb-cyber) · [Email](mailto:iitianhaseeb@gmail.com)
