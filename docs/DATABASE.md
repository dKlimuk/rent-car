# Database Design — Phase 04

Status: accepted design; Drizzle configuration, schema, SQL migrations, development seed and real read-query exercises implemented and verified locally (Phase 04.3–04.6; user-reported runtime checks). Booking transaction core and verification scripts implemented in main (Phase 04.7, source `458d189`); final local runtime results and review pending. Updated 2026-12-14.
Business rules: [REQUIREMENTS.md](REQUIREMENTS.md). Decisions: [DECISIONS.md](DECISIONS.md).

## 1. Local PostgreSQL

Windows 11 + Rancher Desktop (WSL2, Moby, Kubernetes disabled), Docker Compose, image `postgres:18.7-bookworm`. Service `db`; port `127.0.0.1:5432`; named volume `postgres_data` mounted at `/var/lib/postgresql` (PostgreSQL 18 data directory `/var/lib/postgresql/18/docker`). Database and local user: `car_rental`. Server timezone UTC; rental UI timezone Europe/Minsk. Next.js runs on Windows.

Root `compose.yaml`, dependency manifests and `.env.example` are committed in main; actual `.env` remains local and ignored. Compose reads `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, optional `POSTGRES_PORT` (5432). Next.js and database scripts use `DATABASE_URL`. Keep actual secrets in ignored root `.env`; commit only placeholders in `.env.example`.

```powershell
docker compose up -d
docker compose ps
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

`docker compose down` retains data; `docker compose down -v` deletes project volumes and must not be used for routine shutdown. Persistence after container recreation was verified by the user; test table removed. PostgreSQL connectivity via psql verified.

## 2. ER Diagram

```mermaid
erDiagram
    CARS ||--o{ BOOKINGS : has
    CARS {
        integer id PK
        text slug UK
        text brand
        text model
        smallint year
        car_category category
        car_transmission transmission
        car_fuel_type fuel_type
        smallint seats
        integer daily_rate_minor
        text description
        text image_url
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    BOOKINGS {
        integer id PK
        integer car_id FK
        text customer_name
        text customer_phone
        text customer_email
        text customer_comment
        timestamptz pickup_at
        timestamptz return_at
        integer daily_rate_minor
        integer rental_days
        bigint total_price_minor
        booking_status status
        timestamptz created_at
        timestamptz updated_at
    }
```

One physical car has zero or more bookings; each booking belongs to one car. No separate customers, availability, brands, categories, payments, locations, images or audit-history tables for MVP. User/Auth schema is deferred to Phase 07.

## 3. Physical schema

All columns NOT NULL except `bookings.customer_email` and `bookings.customer_comment`. SQL names snake_case, TypeScript camelCase. Primary keys integer GENERATED ALWAYS AS IDENTITY. No hard delete of cars with bookings (ON DELETE RESTRICT); deactivate instead.

### cars

| Column | Type | Constraint/default |
|---|---|---|
| id | integer | PK, identity always |
| slug | text | UNIQUE |
| brand | text | |
| model | text | |
| year | smallint | CHECK (year >= 1886) |
| category | car_category | |
| transmission | car_transmission | |
| fuel_type | car_fuel_type | |
| seats | smallint | CHECK (seats > 0) |
| daily_rate_minor | integer | CHECK (daily_rate_minor > 0) |
| description | text | |
| image_url | text | |
| is_active | boolean | DEFAULT true |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

### bookings

| Column | Type | Constraint/default |
|---|---|---|
| id | integer | PK, identity always |
| car_id | integer | FK cars(id) ON DELETE RESTRICT |
| customer_name | text | |
| customer_phone | text | |
| customer_email | text | nullable |
| customer_comment | text | nullable |
| pickup_at | timestamptz | |
| return_at | timestamptz | CHECK (return_at > pickup_at) |
| daily_rate_minor | integer | CHECK (daily_rate_minor > 0) |
| rental_days | integer | CHECK (rental_days > 0); must match elapsed rental duration |
| total_price_minor | bigint | CHECK (total_price_minor = daily_rate_minor::bigint * rental_days) |
| status | booking_status | DEFAULT pending |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

Application explicitly updates updated_at on writes. Default now() does not automatically update it.

### PostgreSQL enums

| Type | Values |
|---|---|
| car_category | compact (Компакт), midsize (Средний), business (Бизнес), suv (Внедорожники), minivan (Микроавтобусы) |
| car_transmission | manual, automatic |
| car_fuel_type | petrol, diesel, hybrid, electric, lpg |
| booking_status | pending, confirmed, rejected, cancelled |

The initial migration fixes `minivan` as the stored identifier; labels remain independent of DB identifiers. Any future change requires a new migration.

### Money and time

BYN in minor units (kopecks), integer daily rates; bigint total to avoid 32-bit multiplication overflow. Price Snapshot: booking rate copied at creation; rescheduling recalculates days and total using saved rate. Implemented Drizzle duration check: `rental_days = ceil(extract(epoch from (return_at - pickup_at)) / 86400)`. Validate positive finite dates and supported ranges at server. Maximum rental duration is 45 elapsed 24-hour days, inclusive, for creation and rescheduling (BR-21); enforce in Service Layer, not a database CHECK. `totalPriceMinor` maps to native TypeScript `bigint` via Drizzle `mode: "bigint"`; use `BigInt(dailyRateMinor) * BigInt(rentalDays)` for exact calculation and decimal strings at JSON boundaries. Server validation, DTO conversion and related tests are pending. Buffer Time not billed. UTC storage/display conversion to Europe/Minsk, 30-minute input step. No database CHECK against now() for future start (time-dependent rule belongs to service).

## 4. Indexes

PK and UNIQUE automatically create indexes. Initial additional B-tree indexes: bookings(car_id), bookings(created_at), bookings(status, created_at). Exclusion constraint creates GiST index; no duplicate indexes. Revisit based on actual queries and EXPLAIN ANALYZE.

## 5. Confirmed booking exclusion

Only confirmed rows participate in the exclusion constraint. Buffer Time is fixed at 60 minutes; blocking range [pickup_at, return_at + 60 minutes). Example: return 12:00, next pickup 12:30 conflicts, 13:00 allowed if no other conflict.

Implemented migration (`drizzle/0001_booking_exclusion.sql`, equivalent SQL shown without Drizzle statement-breakpoint markers):
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings
ADD CONSTRAINT bookings_no_confirmed_overlap
EXCLUDE USING gist (
    car_id WITH =,
    tstzrange(
        pickup_at,
        ((return_at AT TIME ZONE 'UTC') + interval '60 minutes') AT TIME ZONE 'UTC',
        '[)'
    ) WITH &&
) WHERE (status = 'confirmed');
```

Explicit UTC conversion avoids the non-immutable timestamptz + interval expression in an index. The extension and exclusion constraint are installed by a tracked custom SQL migration because the installed Drizzle Kit does not express them in TypeScript schema snapshots. Do not rely on schema push to manage unsupported objects.

The earlier temporary-table experiment and the Phase 04.5 basic checks on the actual tables cover rejection of a confirmed booking within the 60-minute buffer and acceptance exactly at the boundary. SQLSTATE 23P01 is exclusion violation; map expected conflicts to a safe domain error. Phase 04.7 adds scripts for cross-car/pending/update/cancel and concurrent transaction cases; final local results are pending.

## 6. Availability and concurrency

Calendar is informational; server must recheck on creation (pending), confirmation and rescheduling of pending/confirmed, excluding the current booking on update. Pending does not block; several pending requests for a free period are allowed, and a later confirmation may overlap an existing pending. New pending must not overlap any existing confirmed for the same car. Exclusion alone intentionally does not enforce this directional creation rule.

Implemented booking protocol in Phase 04.7: in one PostgreSQL transaction (READ COMMITTED), acquire row lock on the car with SELECT FOR UPDATE before availability check and write. All relevant booking operations (creation, confirmation, rescheduling, cancellation) and car availability mutations must follow the same lock order/protocol. Re-read state after acquiring lock, perform checks and mutation atomically, roll back on failure. Exclusion remains final database safeguard for confirmed overlaps even if caller bypasses the service. Existing bookings are looked up for carId, then the car and booking rows are locked in that order. Verification scripts exercise independent transactions; final local results are pending. Future car availability mutations must use the same protocol.

Server layer handles transitions, authorization, active car checks, future dates, input validation and authoritative price calculation. DB constraints enforce referential integrity, enum values, required fields, valid period, positive price/days, amount consistency and confirmed non-overlap. Contact data is admin-only.

## 7. Drizzle integration and handoff

Phase 04.3 and 04.4 are DONE; implementation commit `e13791a` is in main. Manifest ranges: drizzle-orm ^0.45.4, drizzle-kit ^0.31.11, pg ^8.23.1, @types/pg ^8.23.1, dotenv ^18.0.10, tsx ^4.23.15 and server-only ^0.0.1. Exact resolved versions are tracked in package-lock.json.

Implemented paths:

- `src/db/index.ts` — server-only connection, pg Pool (5000 ms connection timeout, development reuse through globalThis), `drizzle({ client: pool, schema })`.
- `src/db/schema/enums.ts`, `cars.ts`, `bookings.ts`, `index.ts` — shared schema and exports.
- `drizzle.config.ts` — PostgreSQL dialect, root .env via dotenv, schema entry `./src/db/schema/index.ts`, output `./drizzle`.
- `scripts/check-db.ts` — read-only connection smoke test and SQL generation for cars/bookings via `.toSQL()`; closes the pool after execution. `npm run db:check` uses `node --conditions=react-server --import tsx` to load the server-only module outside Next.js.

Local verification (reported successful by the user): connection, TypeScript, ESLint, SQL export and runtime schema integration. Export contains four ENUM types, two tables (15 and 14 columns), two PKs, one FK with ON DELETE RESTRICT, one UNIQUE, eight CHECK constraints and three additional B-tree indexes. Export and `.toSQL()` do not execute table creation or table queries. The permanent exclusion constraint is intentionally not present in the TypeScript schema.

## 8. SQL Migrations — Phase 04.5 (DONE)

Source commit: `027f1147` on main. The following artifacts are committed:

- `drizzle/0000_initial.sql` — four ENUM types, two business tables, two identity primary keys, one FK with ON DELETE RESTRICT, one UNIQUE, eight CHECK constraints and three additional B-tree indexes.
- `drizzle/0001_booking_exclusion.sql` — `btree_gist` and partial GiST exclusion constraint `bookings_no_confirmed_overlap` with the UTC-normalized 60-minute buffer.
- `drizzle/meta/0000_snapshot.json`, `0001_snapshot.json` and `_journal.json` — Drizzle schema snapshots and generation history (format version 7); the journal contains both migrations in order.

The full database is reproduced by applying the SQL migration history, not by using the TypeScript schema alone. Keep all artifacts in Git; do not edit an applied migration. Generate a new migration for future schema changes. The PostgreSQL table `drizzle.__drizzle_migrations` tracks applied migrations (id, SQL hash and generation timestamp). Re-running migrate skips already applied migrations.

### 8.1. Local workflow

From the repository root, with the local PostgreSQL container healthy and root .env configured:

```powershell
npm run db:generate
npm run db:migrate
npx drizzle-kit check
npm run db:check
npm run db:studio
```

Generate only when introducing schema changes; a fresh checkout with committed migrations needs `npm run db:migrate`, not a new generation. Review generated SQL before applying. For a custom migration use `npm run db:generate -- --custom --name=<name>`, then fill in its SQL and inspect the journal. `drizzle-kit check` checks migration history consistency, not database execution. Do not use `drizzle-kit push`.

DBeaver Community is installed locally for database inspection and SQL execution (PostgreSQL connection: 127.0.0.1, configured POSTGRES_PORT, POSTGRES_DB and POSTGRES_USER; password from local .env). Drizzle Studio is available through the npm script; use only locally. Schema changes must remain tracked migrations, not GUI DDL.

### 8.2. Local verification

Based on the user's completion of the local workflow (not an independently executed test run):

- Both migrations applied; two rows in the migration history, public tables, ENUM types, extension and constraints visible in PostgreSQL/DBeaver.
- Expected physical layout: 13 PK/FK/UNIQUE/CHECK/EXCLUDE constraints (excluding NOT NULL), seven application indexes including the GiST index.
- Manual SQL experiment: valid confirmed booking accepted; next pickup at return + 30 minutes rejected (23P01); return + 60 minutes accepted; incorrect total rejected (23514); deletion of a referenced car rejected (23503).
- SAVEPOINT and ROLLBACK used to restore transaction state and discard test records; identity sequence increments are not rolled back.
- Repeat migrate checked with unchanged migration history. Test data and concurrency automation are not part of this phase.

## 9. Seed Data & Queries — Phase 04.6 (DONE)

Implementation commit: `74f10e6e` on main. No schema changes, new migrations or dependencies.

### 9.1. Development seed strategy

- Handcrafted TypeScript fixtures using Drizzle inferred insert types; no Faker or separate seed library. Sample data is not part of schema migrations or production deployment.
- 15 physical cars (13 active, 2 inactive), all five categories, five fuel types and both transmissions; two Camry units have distinct slugs. Images use `public/images/cars/placeholder.svg`.
- 30 bookings: 12 confirmed, 10 pending, 4 rejected, 4 cancelled. Fixtures include historical and future periods, overlapping pending requests, an existing pending overlapping a later confirmed booking, separate cars with the same model, confirmed periods exactly 60 minutes apart, sub-day and 25-hour rentals, a 45-day rental, historical price snapshot, nullable contacts/comments and cars without bookings.
- `scripts/seed/cars.ts` exports `carSeedData`; `scripts/seed/bookings.ts` exports `getSeedBaseDate` and `createBookingSeedData`. The default base date is the start of the current day in Europe/Minsk (UTC+03:00 for contemporary seed dates). The same base date gives the same fixture values; identity IDs may differ. Offsets and duration are seed-only inputs, not application or database fields. Existing records do not move when time passes.
- Rental days and bigint totals are calculated from the period and saved rate. Historical timestamps are synthesized; contact data is fictional, with non-routable test phone numbers and example.invalid email addresses.
- `scripts/seed/validate.ts` checks counts, slugs, references, positive values, dates, duration, money, representative overlaps and reproducibility with `node:assert/strict`. It is a standalone fixture check, not production service validation.

### 9.2. Execution and safety

Use the local Docker Compose database with migrations already applied. In the ignored root `.env`, explicitly set `ALLOW_DEV_SEED=true` only for local development; `.env.example` keeps it false.

```powershell
npm run db:check
npx tsx scripts/seed/validate.ts
npm run db:seed
npm run db:queries
npm run db:queries:advanced
```

`scripts/seed.ts` rejects NODE_ENV=production, missing opt-in or unexpected DATABASE_URL (loopback 127.0.0.1, database and user car_rental, configured POSTGRES_PORT, no URL query/hash). This is an accidental-use guard, not proof of database identity behind a tunnel. Do not use it against production or shared databases.

Empty Database Only: both business tables must be empty. A READ COMMITTED transaction takes SHARE ROW EXCLUSIVE table locks with NOWAIT before checking emptiness, inserts cars, obtains id/slug through RETURNING, maps carSlug to generated carId and inserts bookings. A failure rolls back inserted rows; generated identity sequences need not roll back. Locks release when the transaction ends. The pool is closed and errors set a nonzero exit code. Repeated seeding of a populated database is deliberately rejected; no automatic deletion, truncate, reset or upsert. Seed table locking is not the application booking concurrency protocol.

### 9.3. Read-query exercises

- `scripts/queries/basic.ts` (`npm run db:queries`): full/partial SELECT, WHERE/eq, active catalog, lookup by slug, ORDER BY and LIMIT; inspect parameterized SQL with toSQL().
- `scripts/queries/advanced.ts` (`npm run db:queries:advanced`): AND/OR, inclusive price range, stable sorting, pending bookings with cars via INNER JOIN, cars without bookings via LEFT JOIN/IS NULL, status counts and per-car counts via COUNT/GROUP BY (COUNT(bookings.id) preserves zero counts).
- These are standalone read-only learning scripts using the existing server-only db module, not final module query functions. Price/transmission filtering is an exercise, not an expansion of MVP requirements. No public contact data is selected in these examples.

### 9.4. Verification

Source artifacts and npm scripts reviewed in main. User reported all local final checks successful on 2026-12-10: formatting, ESLint, TypeScript, DB connection, fixture validation, seed execution and repeat-run rejection, basic/advanced queries, DBeaver counts (15 cars, 13 active, 2 inactive; 30 bookings with the status distribution above), and Git secret exclusion. The assistant reviewed source, not the user's running database.

## 10. Transactions & Concurrency — Phase 04.7 (IMPLEMENTED)

Source commit: `458d189` on main (2026-12-14). No new schema migration is required by the booking core.

### 10.1. Implementation

- `src/db/types.ts`: derives the Drizzle transaction type.
- `src/modules/bookings/data/`: availability conflict query, car/booking read and row-lock queries, insert and update mutations.
- `src/modules/bookings/services/`: transaction orchestration, price calculation, Car → Booking locking and domain errors.
- Operations: `createBooking`, `confirmBooking`, `rescheduleBooking`, `cancelBooking`, `rejectBooking`.
- One READ COMMITTED transaction per operation, with locks, business checks and writes using the same transaction executor. Error mapping occurs after rollback; only SQLSTATE 23P01 for `bookings_no_confirmed_overlap` is mapped to BOOKING_CONFLICT.
- New requests use the current car rate and pending status; rescheduling retains saved rate and status. Billing uses elapsed 24-hour periods rounded up, a 45-day maximum and bigint totals; availability uses confirmed-only buffered ranges and self-exclusion on updates.

### 10.2. Verification commands (local development only)

Use the existing local Compose database and applied migrations. Availability and mutation exercises rely on development seed data; do not reset a populated database merely to run them. The locking and operation scripts create temporary isolated fixtures and attempt cleanup in finally blocks. Set `ALLOW_BOOKING_TESTS=true` only for intentional local runs (ignored root .env or temporary shell environment); remove or disable afterward. Never run these scripts against production or shared databases.

```powershell
npm run db:check
npm run db:queries:availability
npm run db:transactions:pricing
npm run db:transactions:mutations
$env:ALLOW_BOOKING_TESTS = "true"
node --conditions=react-server --import tsx scripts/transactions/locking.ts
npm run db:transactions:create
Remove-Item Env:ALLOW_BOOKING_TESTS
npm run lint
npx tsc --noEmit
npm run build
```

The locking script has no npm alias in the current package.json. The create script also covers confirmation, rescheduling, cancellation, rejection, real exclusion errors, rollback, snapshot, buffer boundaries, cross-car independence and concurrent creates/confirmations. Script presence is not proof of successful execution.

### 10.3. Remaining verification and boundaries

Final local results, final Code Review and confirmation of proposed policies are outstanding. Inactive-car confirmation/rescheduling, expired pending confirmation and cancellation of started confirmed rentals require product agreement; current behavior is conservative. Boundary validation, authorization, public calendar queries, DTO serialization and application integration remain future work. Future car availability updates must follow the same locking protocol.

The user deferred the detailed 04.7.7 architecture/code walkthrough. Phase 05 Frontend Development may proceed without claiming Phase 04 verification complete. Close outstanding verification, review and open business policies before accepting Phase 06 Booking Module integration. Local containerization is planned for Phase 09 and public VPS deployment for Phase 10.

## References

- [PostgreSQL 18 constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)
- [PostgreSQL range types](https://www.postgresql.org/docs/18/rangetypes.html)
- [btree_gist](https://www.postgresql.org/docs/18/btree-gist.html)
- [Explicit locking](https://www.postgresql.org/docs/18/explicit-locking.html)
- [Drizzle PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql)
- [Drizzle migrations](https://orm.drizzle.team/docs/migrations)
