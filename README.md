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
- Drizzle ORM (planned)
- PostgreSQL (planned)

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

Docker Desktop is not used in this project. The exact database startup commands will be added when the Phase 04 Compose configuration is implemented.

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

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command                | Description                        |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | Start development server           |
| `npm run build`        | Create production build            |
| `npm run start`        | Start production server            |
| `npm run lint`         | Run ESLint                         |
| `npm run lint:fix`     | Automatically fix ESLint issues    |
| `npm run format`       | Format project files with Prettier |
| `npm run format:check` | Check code formatting              |
| `npx tsc --noEmit`     | Check TypeScript types             |

## Environment Variables

Environment variable templates are stored in `.env.example`.

Local environment configuration should be stored in `.env.local`.

Currently, no environment variables are required to run the application.

`DATABASE_URL` will be configured when PostgreSQL and Drizzle ORM are introduced in Phase 04.

Never commit `.env.local` or other files containing secrets.

## Project Structure

```text
car_rental/
├── docs/                 # Project documentation
├── public/               # Static assets
├── src/
│   ├── app/              # Next.js routes and layouts
│   ├── components/
│   │   ├── ui/           # shadcn/ui components
│   │   └── shared/       # Shared UI components
│   ├── lib/              # Shared utilities
│   ├── modules/          # Business modules (planned)
│   └── db/               # Database configuration (planned)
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
- PostgreSQL is the planned primary data store.
- Drizzle ORM will provide database access.

Detailed architecture and architectural decisions are documented in `docs/`.

## Project Documentation

| Document                                | Description                                |
| --------------------------------------- | ------------------------------------------ |
| [PROJECT.md](docs/PROJECT.md)           | Project overview and goals                 |
| [REQUIREMENTS.md](docs/REQUIREMENTS.md) | Functional and non-functional requirements |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Application architecture                   |
| [DECISIONS.md](docs/DECISIONS.md)       | Architecture Decision Records              |
| [ROADMAP.md](docs/ROADMAP.md)           | Development phases and progress            |
| [UI_UX.md](docs/UI_UX.md)               | User flows and UI/UX design                |

## Deployment

Production deployment target: Ubuntu Linux VPS using Docker Engine, Docker Compose, PostgreSQL and a reverse proxy. Rancher Desktop is used only for local development.

Deployment configuration will be documented separately as part of the infrastructure phase.
