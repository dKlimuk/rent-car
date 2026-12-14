# Car Rental

A full-stack car rental web application built as a learning project.

The application allows customers to browse vehicles, check rental availability, calculate rental prices, and submit booking requests. Administrators can manage incoming bookings through a protected admin panel.

## Tech Stack

### Frontend

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui (Base UI)
- Lucide Icons

### Backend

- Next.js Server Components
- Next.js Server Actions
- Drizzle ORM + node-postgres (pg; connection, schema and SQL migrations verified locally)
- PostgreSQL 18.7 (local environment verified)

### Development Tools

- npm
- ESLint
- Prettier
- Git

### Testing (planned)

- Vitest
- Playwright

## Prerequisites

- Node.js 22+
- npm 12+
- Git
- Rancher Desktop with WSL2 backend (for local PostgreSQL development)

## Local Database Environment

Rancher Desktop is used to run PostgreSQL locally. Configure it as follows:

- Container runtime: `dockerd (Moby)`.
- Kubernetes: disabled.
- Use Docker CLI and Docker Compose (`docker compose`) to manage containers.
- PostgreSQL data is stored in a Docker Named Volume.
- Next.js runs locally on Windows and connects to the containerized PostgreSQL instance.

Docker Desktop is not used in this project. The local Compose configuration is committed in this branch and has been tested. See [DATABASE.md](docs/DATABASE.md) for the local environment, startup commands and current handoff.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dKlimuk/rent-car.git
cd rent-car
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure and start the local database

Copy `.env.example` to `.env` and set a local password and matching `DATABASE_URL` (URL-encode special characters in the connection URL). Do not overwrite an existing working `.env` or change the credentials of an initialized database unintentionally.

```bash
docker compose up -d
docker compose ps
npm run db:migrate
npm run db:check
```

Wait until the database is healthy before applying migrations. The smoke test checks the connection and generates example SELECT SQL without querying application tables. The initial and custom migrations are committed and verified locally; they create the application schema and confirmed-booking exclusion constraint. Development seed and read-query exercises are implemented (Phase 04.6). Phase 04.7 adds the booking transaction core and verification scripts; final local test results remain pending.

### 4. Optional: populate a fresh local development database

After applying migrations, explicitly set `ALLOW_DEV_SEED=true` in the ignored root `.env` (the template defaults to false). Use only the local Compose database; never run development seeding against production or shared databases.

```bash
npx tsx scripts/seed/validate.ts
npm run db:seed
npm run db:queries
npm run db:queries:advanced
```

The seed inserts 15 cars and 30 fictional bookings in a single transaction. Both business tables must be empty. A repeated run against a populated database exits with an error without adding or deleting rows. There is no automatic reset. Set `ALLOW_DEV_SEED=false` again after seeding. Booking dates are generated relative to the day of seeding in Europe/Minsk; existing rows do not shift. See [DATABASE.md](docs/DATABASE.md) for the safety checks and expected counts.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command                            | Description                                             |
| ---------------------------------- | ------------------------------------------------------- |
| `npm run dev`                      | Start development server                                |
| `npm run build`                    | Create production build                                 |
| `npm run start`                    | Start production server                                 |
| `npm run lint`                     | Run ESLint                                              |
| `npm run lint:fix`                 | Automatically fix ESLint issues                         |
| `npm run format`                   | Format project files with Prettier                      |
| `npm run format:check`             | Check code formatting                                   |
| `npx tsc --noEmit`                 | Check TypeScript types                                  |
| `npm run db:generate`              | Generate SQL migrations after schema changes            |
| `npm run db:migrate`               | Apply pending tracked migrations                        |
| `npm run db:check`                 | Check database connection and SQL generation            |
| `npm run db:studio`                | Launch local Drizzle Studio                             |
| `npx tsx scripts/seed/validate.ts` | Validate development fixtures without DB access         |
| `npm run db:seed`                  | Seed empty local business tables (explicit opt-in)      |
| `npm run db:queries`               | Run basic read-query exercises                          |
| `npm run db:queries:advanced`      | Run filtering, sorting, joins and aggregation exercises |
| `npx drizzle-kit check`            | Check migration history consistency                     |

Review generated SQL before applying it. Commit SQL migrations and metadata together, and never edit an applied migration. Do not use `drizzle-kit push` for this project: the custom exclusion constraint is not represented in the TypeScript schema. DBeaver Community is optional for local SQL queries and physical schema inspection; see [DATABASE.md](docs/DATABASE.md).

### Booking transaction checks

Run only against the local development database with migrations and appropriate development fixtures. See [DATABASE.md](docs/DATABASE.md#102-verification-commands-local-development-only) for the full verification sequence and safety requirements.

```powershell
npm run db:queries:availability
npm run db:transactions:pricing
npm run db:transactions:mutations
$env:ALLOW_BOOKING_TESTS = "true"
node --conditions=react-server --import tsx scripts/transactions/locking.ts
npm run db:transactions:create
Remove-Item Env:ALLOW_BOOKING_TESTS
```

## Environment Variables

Environment variable templates are stored in `.env.example`.

For Phase 04 local Compose and database tooling, use a root `.env` file (ignored by Git). See DATABASE.md for required variable names.

Configure `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, optional `POSTGRES_PORT` (default 5432), and `DATABASE_URL` before using the database. Next.js reads its environment, and standalone scripts and Drizzle Kit load the root `.env` via dotenv.

`ALLOW_DEV_SEED` defaults to false in the template. Enable it only for intentional local development seeding.

Never commit `.env`, `.env.local` or other files containing secrets.

## Project Structure

```text
car_rental/
├── docs/                 # Project documentation
├── drizzle/              # Tracked SQL migrations and metadata
├── public/               # Static assets
├── src/
│   ├── app/              # Next.js routes and layouts
│   ├── components/
│   │   ├── ui/           # shadcn/ui components
│   │   └── shared/       # Shared UI components
│   ├── lib/              # Shared utilities
│   ├── modules/          # Business modules (Bookings transaction core implemented)
│   └── db/               # Connection and Drizzle schema
├── scripts/              # Database tooling and learning exercises
│   ├── check-db.ts       # Connection smoke test
│   ├── seed.ts           # Guarded development seed
│   ├── seed/             # Fixtures and validation
│   ├── queries/          # Basic, advanced and availability queries
│   └── transactions/     # Booking transaction verification scripts
├── compose.yaml
├── drizzle.config.ts
├── .env.example
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Architecture

The application follows a **Modular Monolith** architecture.

- One Next.js application handles frontend and backend functionality.
- Server Components are used by default.
- Server Actions handle UI-triggered mutations.
- Business logic is organized into feature-based modules.
- Data access is separated from business logic.
- PostgreSQL is the primary data store.
- Drizzle ORM provides database access; schema integration, physical SQL migrations, development seed and read-query exercises are verified locally (Phase 04.6 complete). Phase 04.7 implements the booking transaction core (source `458d189`); final local verification and review are pending. See [DATABASE.md](docs/DATABASE.md).

Detailed architecture and architectural decisions are documented in `docs/`.

## Project Documentation

| Document                                | Description                                |
| --------------------------------------- | ------------------------------------------ |
| [PROJECT.md](docs/PROJECT.md)           | Project overview and goals                 |
| [REQUIREMENTS.md](docs/REQUIREMENTS.md) | Functional and non-functional requirements |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Application architecture                   |
| [DECISIONS.md](docs/DECISIONS.md)       | Architecture Decision Records              |
| [ROADMAP.md](docs/ROADMAP.md)           | Development phases and progress            |
| [DATABASE.md](docs/DATABASE.md)         | Database schema, integrity and local setup |
| [UI_UX.md](docs/UI_UX.md)               | User flows and UI/UX design                |

## Deployment

Current focus: Phase 05 — Frontend Development. Continue using the existing local setup described above; Phase 04.7 final verification remains pending and must be completed before accepting Phase 06 Booking Module integration.

- Phase 09 — Containerization & Local Deployment: independent production-like Docker Compose project in Rancher Desktop / Moby with Next.js, PostgreSQL and Nginx, private application/database ports and local HTTPS.
- Phase 10 — VPS Deployment, CI/CD & Production: Ubuntu Linux VPS using Docker Engine, Docker Compose, PostgreSQL and Nginx, public DNS and HTTPS, automated delivery and verified backups. Rancher Desktop is not installed on the VPS.

Public hosting is deferred until the local MVP is functional, tested and containerized. Deployment configuration will be documented in `docs/DEPLOYMENT.md` during Phase 09 and updated in Phase 10.
