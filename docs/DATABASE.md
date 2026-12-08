# Database Design — Phase 04

Status: accepted design; Drizzle configuration and schema implemented and verified locally (Phase 04.3–04.4). Physical migrations and exclusion constraint pending. Updated 2026-12-08.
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

One physical car has zero or more bookings; each booking belongs to one car. No separate customers, availability, brands, categories, payments, locations, images or audit-history tables for MVP. User/Auth schema is deferred to Phase 08.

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

The last concrete category list uses minivan; minibus/van were discussed as alternative identifiers, not explicitly selected. Keep minivan for now unless user decides otherwise before migration. Labels remain independent of DB identifiers.

### Money and time

BYN in minor units (kopecks), integer daily rates; bigint total to avoid 32-bit multiplication overflow. Price Snapshot: booking rate copied at creation; rescheduling recalculates days and total using saved rate. Implemented Drizzle duration check: `rental_days = ceil(extract(epoch from (return_at - pickup_at)) / 86400)`. Validate positive finite dates and supported ranges at server. Maximum rental duration is 45 elapsed 24-hour days, inclusive, for creation and rescheduling (BR-21); enforce in Service Layer, not a database CHECK. `totalPriceMinor` maps to native TypeScript `bigint` via Drizzle `mode: "bigint"`; use `BigInt(dailyRateMinor) * BigInt(rentalDays)` for exact calculation and decimal strings at JSON boundaries. Server validation, DTO conversion and related tests are pending. Buffer Time not billed. UTC storage/display conversion to Europe/Minsk, 30-minute input step. No database CHECK against now() for future start (time-dependent rule belongs to service).

## 4. Indexes

PK and UNIQUE automatically create indexes. Initial additional B-tree indexes: bookings(car_id), bookings(created_at), bookings(status, created_at). Exclusion constraint creates GiST index; no duplicate indexes. Revisit based on actual queries and EXPLAIN ANALYZE.

## 5. Confirmed booking exclusion

Only confirmed rows participate in the exclusion constraint. Buffer Time is fixed at 60 minutes; blocking range [pickup_at, return_at + 60 minutes). Example: return 12:00, next pickup 12:30 conflicts, 13:00 allowed if no other conflict.

Migration target (tested equivalent on a temporary table):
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

Explicit UTC conversion avoids the non-immutable timestamptz + interval expression in an index. Use a tracked custom SQL migration if installed Drizzle Kit cannot express the constraint. Do not rely on schema push to manage unsupported objects.

Local temporary-table experiment: overlapping confirmed insertion rejected, insertion exactly at the buffer boundary accepted; two successful rows observed with IDs 1 and 3. ROLLBACK cleanup should be checked (no permanent tables expected). Actual permanent migration, cross-car/pending/update/cancel cases and concurrent transactions still need integration tests. SQLSTATE 23P01 is exclusion violation; map expected conflicts to safe domain error.

## 6. Availability and concurrency

Calendar is informational; server must recheck on creation (pending), confirmation and rescheduling of pending/confirmed, excluding the current booking on update. Pending does not block; several pending requests for a free period are allowed, and a later confirmation may overlap an existing pending. New pending must not overlap any existing confirmed for the same car. Exclusion alone intentionally does not enforce this directional creation rule.

Chosen design direction for Phase 04.7: in one PostgreSQL transaction (READ COMMITTED), acquire row lock on the car with SELECT FOR UPDATE before availability check and write. All relevant booking operations (creation, confirmation, rescheduling, cancellation) and car availability mutations must follow the same lock order/protocol. Re-read state after acquiring lock, perform checks and mutation atomically, roll back on failure. Exclusion remains final database safeguard for confirmed overlaps even if caller bypasses the service. Test two independent sessions; detailed implementation and verification are pending.

Server layer handles transitions, authorization, active car checks, future dates, input validation and authoritative price calculation. DB constraints enforce referential integrity, enum values, required fields, valid period, positive price/days, amount consistency and confirmed non-overlap. Contact data is admin-only.

## 7. Drizzle integration and handoff

Phase 04.3 and 04.4 are DONE; implementation commit `e13791a` is in main. Manifest ranges: drizzle-orm ^0.45.4, drizzle-kit ^0.31.11, pg ^8.23.1, @types/pg ^8.23.1, dotenv ^18.0.10, tsx ^4.23.15 and server-only ^0.0.1. Exact resolved versions are tracked in package-lock.json.

Implemented paths:

- `src/db/index.ts` — server-only connection, pg Pool (5000 ms connection timeout, development reuse through globalThis), `drizzle({ client: pool, schema })`.
- `src/db/schema/enums.ts`, `cars.ts`, `bookings.ts`, `index.ts` — shared schema and exports.
- `drizzle.config.ts` — PostgreSQL dialect, root .env via dotenv, schema entry `./src/db/schema/index.ts`, output `./drizzle`.
- `scripts/check-db.ts` — read-only connection smoke test and SQL generation for cars/bookings via `.toSQL()`; closes the pool after execution. `npm run db:check` uses `node --conditions=react-server --import tsx` to load the server-only module outside Next.js.

Local verification (reported successful by the user): connection, TypeScript, ESLint, SQL export and runtime schema integration. Export contains four ENUM types, two tables (15 and 14 columns), two PKs, one FK with ON DELETE RESTRICT, one UNIQUE, eight CHECK constraints and three additional B-tree indexes. Export and `.toSQL()` do not execute table creation or table queries. The permanent exclusion constraint is intentionally not present in the TypeScript schema.

### 8. Next iteration — Phase 04.5 SQL Migrations

Continue in a new project chat. No initial project migrations have been generated or applied yet.

1. Check local database state (including temporary experiment cleanup) and current Git state; do not delete the Docker volume.
2. Generate and inspect the initial Drizzle migration and metadata.
3. Create and inspect a tracked custom SQL migration for `btree_gist` and `bookings_no_confirmed_overlap` using the UTC-normalized expression in section 5.
4. Apply migrations in order and verify PostgreSQL tables, ENUMs, keys, CHECKs, indexes, extension and exclusion constraint, along with migration history. Verify re-running migrations does not reapply completed migrations.
5. Check basic exclusion boundary behavior on the real schema; keep the broader integrity/concurrent transaction matrix for Phase 04.7. Commit migration artifacts and update documentation after verification.

Use tracked migrations, not `drizzle-kit push`, because the custom exclusion constraint must remain reproducible. Phase 04.6 seed data and read queries and Phase 04.7 transaction/concurrency tests remain pending.

## References

- [PostgreSQL 18 constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)
- [PostgreSQL range types](https://www.postgresql.org/docs/18/rangetypes.html)
- [btree_gist](https://www.postgresql.org/docs/18/btree-gist.html)
- [Explicit locking](https://www.postgresql.org/docs/18/explicit-locking.html)
- [Drizzle PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql)
- [Drizzle migrations](https://orm.drizzle.team/docs/migrations)
