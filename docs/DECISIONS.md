# Car Rental — Architecture Decision Records

- Version: 1.2
- Date: 2026-12-10
- Status: accepted baseline for Phase 03–04

Этот документ фиксирует значимые архитектурные решения. Функциональные требования остаются в \`REQUIREMENTS.md\`, подробная архитектура — в \`ARCHITECTURE.md\`.

## ADR-001 — Modular Monolith

- **Status:** Accepted
- **Decision:** Строить приложение как Modular Monolith.
- **Context:** MVP имеет публичный каталог, бронирования и небольшую Admin-панель. Отдельный Backend и микросервисы не дают практической пользы на текущем масштабе.
- **Consequences:** Одно Next.js-приложение, общая кодовая база и PostgreSQL. Внутренняя модульность обеспечивается границами ответственности и зависимостей.

## ADR-002 — Next.js App Router as Fullstack Framework

- **Status:** Accepted
- **Decision:** Использовать Next.js App Router для UI и серверной части.
- **Context:** Согласованный стек уже включает Next.js, React и TypeScript; отдельный Backend не требуется.
- **Consequences:** Server Components, Server Actions и серверные сервисы находятся в одном проекте. Отдельное API-приложение не создаётся.

## ADR-003 — Server Components by Default

- **Status:** Accepted
- **Decision:** Использовать Server Components по умолчанию, Client Components — только для необходимой интерактивности.
- **Context:** Каталог, страницы автомобилей и Admin-страницы преимущественно отображают данные; интерактивность сосредоточена в фильтрах, календаре, формах и диалогах.
- **Consequences:** Доступ к данным выполняется на сервере. Клиентское дерево и JavaScript не расширяются без необходимости.

## ADR-004 — Server Actions for UI Mutations

- **Status:** Accepted
- **Decision:** Использовать Server Actions как основной механизм mutations, инициируемых UI.
- **Context:** MVP не требует отдельного публичного REST API.
- **Consequences:** Создание заявки, изменение статуса и изменение периода проходят через Server Actions. Валидация, авторизация и бизнес-правила остаются на сервере.

## ADR-005 — Route Handlers Are Optional, Not a Required MVP Layer

- **Status:** Accepted
- **Decision:** Не создавать собственные Route Handlers и REST endpoints заранее.
- **Context:** Нет требования предоставлять API мобильному приложению или внешним клиентам. Чтение данных для страниц выполняется Server Components, изменения — Server Actions.
- **Consequences:** Route Handler добавляется только при конкретном HTTP use case (например, webhook или требование Auth-библиотеки). Если календарю понадобится отдельная асинхронная HTTP-загрузка, решение пересматривается на реализации.

## ADR-006 — Feature-based Project Structure

- **Status:** Accepted
- **Decision:** Организовать бизнес-код по функциональным модулям в \`src/modules/\`.
- **Context:** Cars, Bookings и Auth имеют разные зоны ответственности. Feature-based структура держит связанные компоненты, сервисы, схемы и Data Access рядом.
- **Consequences:** Используются модули \`cars\`, \`bookings\` и \`auth\`. Внутри модулей код разделяется по ответственности.

## ADR-007 — No Separate Admin Business Module for MVP

- **Status:** Accepted
- **Decision:** Не создавать \`modules/admin\` на текущем этапе.
- **Context:** Admin — отдельная пользовательская область, но текущие административные операции относятся к существующим бизнес-модулям.
- **Consequences:** Admin routes и layouts находятся в \`app/(admin)/\`; Admin booking UI — в \`modules/bookings/components/admin/\`; проверка прав — в \`modules/auth/\`. Решение можно пересмотреть при появлении самостоятельной Admin business functionality.

## ADR-008 — Separate Routing, UI, Services and Data Access

- **Status:** Accepted
- **Decision:** \`app\` отвечает за маршрутизацию и композицию; компоненты — за UI; Services — за бизнес-сценарии; Data Access — за работу с БД.
- **Context:** Это обеспечивает Separation of Concerns без отдельного Backend.
- **Consequences:** Страницы не содержат SQL и не реализуют бизнес-правила. Server Actions — тонкие точки входа, а не место для всей бизнес-логики.

## ADR-009 — No Repository Classes for MVP

- **Status:** Accepted
- **Decision:** Использовать простые query/mutation функции внутри соответствующих модулей, не вводить Repository-классы заранее.
- **Context:** Для небольшого приложения дополнительная абстракция не даёт достаточной пользы.
- **Consequences:** Data Access организуется файлами \`*.queries.ts\` и \`*.mutations.ts\`. При появлении реальной необходимости архитектуру можно расширить.

## ADR-010 — Module Dependency Rules

- **Status:** Accepted
- **Decision:** Запретить циклические зависимости и прямую взаимную зависимость Cars и Bookings.
- **Context:** Cars отвечает за каталог; Bookings — за бронирование, доступность и цену. Auth отвечает за права доступа.
- **Consequences:**
  - \`app\` может компоновать несколько модулей.
  - \`bookings\` использует серверный публичный API \`auth\` для проверки Admin.
  - \`auth\` не зависит от Cars или Bookings.
  - Booking-specific Data Access может читать необходимые поля автомобиля через общую Drizzle schema, не импортируя внутренности модуля Cars.
  - \`db\` и shared UI не зависят от бизнес-модулей.

## ADR-011 — Route Groups for Public and Admin UI

- **Status:** Accepted
- **Decision:** Использовать Route Groups \`(public)\`, \`(admin)\` и \`(protected)\`.
- **Context:** Public и Admin имеют разные layouts; Admin Login не должен использовать защищённый Admin Layout.
- **Consequences:** Route Groups организуют страницы и layouts, не добавляя сегменты в URL. Сами группы не обеспечивают авторизацию — серверные проверки обязательны.

## ADR-012 — Shared and Feature UI Components

- **Status:** Accepted
- **Decision:** Разделять UI на primitives, shared components и feature components.
- **Context:** shadcn/ui primitives не должны зависеть от бизнес-функций; Car и Booking UI принадлежат соответствующим модулям.
- **Consequences:**
  - \`components/ui/\` — UI primitives.
  - \`components/shared/\` — повторно используемые общие компоненты.
  - \`modules/*/components/\` — компоненты конкретной функции.
  - Booking UI разделяется на \`public/\` и \`admin/\`.

## ADR-013 — Drizzle Migrations in Root Directory

- **Status:** Accepted
- **Decision:** Хранить миграции Drizzle в корневой директории \`drizzle/\`.
- **Context:** Это стандартное и явное место для migration artifacts, отдельно от runtime source code.
- **Consequences:** Drizzle schema находится в \`src/db/schema/\`, конфигурация — в корневом \`drizzle.config.ts\`, SQL migrations — в \`drizzle/\`.

## ADR-014 — Naming and Import Conventions

- **Status:** Accepted
- **Decision:** Использовать единые правила именования и alias \`@/\`.
- **Consequences:**
  - Директории и файлы — kebab-case.
  - React components, types и interfaces — PascalCase.
  - Functions и variables — camelCase.
  - Constants — UPPER_SNAKE_CASE.
  - Zod schema variables — camelCase с суффиксом \`Schema\`.
  - Импорты из \`src\` используют \`@/\`.
  - Предпочитаем прямые импорты; глобальные barrel exports не создаём без необходимости.

## ADR-015 — Expected and Unexpected Error Handling

- **Status:** Accepted
- **Decision:** Разделять ожидаемые ошибки приложения и непредвиденные технические исключения.
- **Consequences:**
  - Zod используется для серверной валидации.
  - Expected validation/domain errors возвращаются как сериализуемые типизированные результаты.
  - Неожиданные ошибки логируются на сервере и не маскируются под бизнес-ошибки.
  - \`notFound()\`, \`redirect()\`, \`error.tsx\`, \`not-found.tsx\` и \`loading.tsx\` используются по назначению.
  - Ошибки клиентских event handlers и вручную вызываемых async операций обрабатываются в точке вызова; Error Boundary не считается универсальным обработчиком всех ошибок.
  - Секреты, SQL, stack traces и лишние персональные данные не раскрываются пользователю.

## ADR-016 — Defer Decisions Until Their Implementation Phase

- **Status:** Accepted
- **Decision:** Не принимать преждевременно решения, которые зависят от ещё не выполненной реализации или исследования.
- **Deferred topics:**
  - Better Auth vs Auth.js.
  - Подробная схема PostgreSQL, индексы и constraints.
  - Механизм транзакций и конкурентной защиты бронирований.
  - Cache/revalidation strategy.
  - Финальная стратегия загрузки данных календаря.
  - Detailed production-like Docker Compose and Nginx configuration (Phase 09), VPS provider and public TLS (Phase 10). Reverse proxy selection accepted in ADR-024.
  - Image storage и email provider.

Эти решения принимаются в соответствующих фазах и фиксируются в этом документе при необходимости.

## ADR-017 — Rancher Desktop for Local Container Development

- **Status:** Accepted
- **Decision:** Использовать Rancher Desktop на Windows 11 с WSL2 backend, Moby (`dockerd`) runtime и Docker Compose. Kubernetes отключён. Docker Desktop не используется.
- **Context:** Docker Desktop недоступен в локальном окружении разработки. Rancher Desktop позволяет запускать Linux-контейнеры на Windows и использовать Docker CLI / Docker Compose workflow, близкий к Production.
- **Consequences:**
  - PostgreSQL для локальной разработки запускается в контейнере через Docker Compose.
  - Данные PostgreSQL хранятся в Docker Named Volume.
  - Next.js запускается локально на Windows через Node.js и подключается к PostgreSQL через локальное соединение.
  - Production на Ubuntu VPS использует Docker Engine и Docker Compose; Rancher Desktop на сервер не устанавливается.
  - Kubernetes не используется в проекте.
  - Конфигурация Compose должна оставаться совместимой с Docker Engine на VPS.


## ADR-018 — Relational Database Schema and Money

- **Status:** Accepted; Drizzle schema and physical SQL migrations implemented and verified locally (Phase 04.4–04.5).
- **Decision:** Two business tables cars and bookings, one-to-many, integer identity primary keys, unique slug, ON DELETE RESTRICT and car deactivation. Customer contact data remains in bookings. Auth tables deferred to Phase 07.
- **Consequences:** PostgreSQL TEXT, ENUM, timestamptz; integer daily rates in BYN minor units, bigint total, price snapshot. Full schema, categories and constraints in [DATABASE.md](DATABASE.md). `totalPriceMinor` uses native TypeScript `bigint` (Drizzle `mode: "bigint"`); convert to decimal strings at JSON boundaries. Compute totals using `BigInt(dailyRateMinor) * BigInt(rentalDays)`. DTO implementation and tests are pending; other input limits remain open.

## ADR-019 — Booking Integrity and Availability

- **Status:** Accepted; permanent exclusion constraint implemented and basic boundary behavior verified locally (Phase 04.5); booking transaction protocol implemented (Phase 04.7, source `458d189`); final local verification and review pending.
- **Decision:** Partial GiST exclusion constraint with btree_gist and UTC-normalized tstzrange, only for confirmed bookings, including 60-minute preparation. Server checks availability for new pending, confirmation and rescheduling. Pending does not block.
- **Consequences:** The permanent constraint is installed by `drizzle/0001_booking_exclusion.sql`, after `0000_initial.sql`. Local basic boundary checks completed in Phase 04.5. Phase 04.7 implements the shared car-row locking protocol with READ COMMITTED transactions, Car → Booking locking and re-reading state, and maps the named exclusion constraint's SQLSTATE 23P01 to BOOKING_CONFLICT after rollback. Scripts cover broader cases; final runtime results are not yet confirmed. Future car availability mutations must follow the same protocol; see DATABASE.md. Keep all SQL migrations and metadata in Git; do not modify applied migrations or use `drizzle-kit push` to manage this schema.

## ADR-020 — PostgreSQL Driver

- **Status:** Accepted; configuration and smoke test complete (Phase 04.3), runtime schema integration complete (Phase 04.4).
- **Decision:** node-postgres (pg) with Drizzle ORM and Drizzle Kit; use connection pooling on the server.
- **Consequences:** Runtime dependencies drizzle-orm, pg and server-only; dev dependencies drizzle-kit, @types/pg, dotenv, tsx. Shared schema is passed to `drizzle({ client: pool, schema })`. Development pool reuse through globalThis, connection timeout 5000 ms, root .env for standalone tooling, and `npm run db:check` verified locally. See DATABASE.md.

## ADR-021 — Maximum Rental Duration

- **Status:** Accepted (2026-12-08); validation implementation pending.
- **Decision:** One booking may cover at most 45 elapsed 24-hour days. The same limit applies to creation and rescheduling; Buffer Time is excluded.
- **Consequences:** Enforce in the Service Layer using a named constant such as `MAX_RENTAL_DAYS = 45`, with boundary tests. Do not introduce a database CHECK for this changeable business policy. Existing positive-duration and rental-day consistency constraints remain unchanged. See BR-21 in [REQUIREMENTS.md](REQUIREMENTS.md).

## ADR-022 — Development Seed Strategy

- **Status:** Accepted and implemented (2026-12-10, Phase 04.6; source commit `74f10e6e`). Local checks reported successful.
- **Decision:** Handcrafted, deterministic TypeScript fixtures using Drizzle inferred insert types, separate from schema migrations and production deployment. Seed only empty local business tables after explicit opt-in; no destructive reset or automatic seeding.
- **Rationale:** Small representative datasets support reproducible learning exercises and realistic booking scenarios without extra dependencies or accidental data loss.
- **Consequences:** `scripts/seed.ts` checks environment and local URL, locks both tables within a READ COMMITTED transaction, inserts cars with RETURNING, maps slugs to generated IDs, inserts bookings and closes the pool. Repeated runs on nonempty tables fail. Fixture validation is a separate command. Dates depend on a single base date; generated IDs are not fixed. Production catalog provisioning remains a separate future decision. See [DATABASE.md](DATABASE.md).

## ADR-022 — Local MVP First

- **Status:** Accepted (2026-12-14).
- **Decision:** Prioritize a functional and tested local MVP before full application containerization and public deployment.
- **Rationale:** Focus on product functionality using the verified development environment; avoid infrastructure work delaying the MVP.
- **Consequences:** Phases 05–08 cover frontend, backend, authentication/admin and testing. Phase 04.7 final local verification, review and open policies remain pending and must be closed before accepting Phase 06 integration. Detailed walkthrough remains deferred. Existing functional requirements and transaction core are unchanged.

## ADR-023 — Local Deployment Environment

- **Status:** Accepted (2026-12-14); implementation planned for Phase 09.
- **Decision:** Use an independent production-like Docker Compose project in the existing Rancher Desktop / WSL2 / Moby environment. Do not require Multipass, another VM, an extra WSL distribution or Kubernetes.
- **Rationale:** No Windows administrator access or hosting expenditure is needed for ordinary operations in the existing authorized environment; learn portable containerization without bypassing corporate policies.
- **Consequences:** Separate database, volume, networks and environment variables; loopback-only Nginx publication, private application/database ports, local test TLS, no privileged containers or unauthorized Windows changes. Linux server provisioning, SSH, systemd and firewall administration remain Phase 10 topics. Availability of specific operations remains subject to corporate policy.

## ADR-024 — Reverse Proxy Selection

- **Status:** Accepted (2026-12-14); implementation pending.
- **Decision:** Use Nginx in Phase 09 local deployment and Phase 10 production. Use test TLS locally and Let's Encrypt / Certbot for public TLS in Phase 10.
- **Rationale:** Study widely used reverse proxy configuration, HTTP headers, TLS termination, logs, certificate issuance and renewal explicitly. Caddy is a valid alternative but not selected.
- **Consequences:** Nginx configuration, certificate handling and renewal must be implemented and verified; no direct public Next.js or PostgreSQL ports.

## ADR-025 — Deferred Public VPS Deployment

- **Status:** Accepted (2026-12-14); implementation pending.
- **Decision:** Defer real VPS provisioning and public deployment until Phase 10 — VPS Deployment, CI/CD & Production, after Phase 09 — Containerization & Local Deployment.
- **Rationale:** Avoid hosting costs during product development; reuse and validate the portable deployment configuration locally first.
- **Consequences:** Provider and plan remain open. Phase 09 acceptance is local only; Phase 10 includes Ubuntu VPS, SSH, firewall, Docker Engine installation, DNS, public HTTPS, CI/CD, independent backups and verified restoration. Public HTTPS remains a final MVP requirement.
