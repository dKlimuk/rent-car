# Car Rental — Architecture

- Version: 1.0
- Date: 2026-12-06
- Status: accepted baseline for Phase 03
- Scope: MVP

## 1. Purpose

Документ описывает техническую архитектуру Car Rental на основе:

- \`PROJECT.md\`
- \`REQUIREMENTS.md\`
- \`UI_UX.md\`

Он фиксирует согласованные архитектурные решения, границы ответственности и правила организации кода. Документ не заменяет функциональные требования; детали схемы PostgreSQL определены в DATABASE.md.

## 2. Architectural Style

Приложение строится как **Modular Monolith** на Next.js App Router.

Основные характеристики:

- Одно Fullstack-приложение на Next.js.
- Frontend и серверная логика находятся в одном проекте.
- Функциональность разделена на бизнес-модули.
- UI, бизнес-логика и доступ к данным имеют разные зоны ответственности.
- PostgreSQL — основной источник данных.
- Drizzle ORM используется для работы с PostgreSQL.
- Отдельный Backend-сервис и микросервисы для MVP не создаются.

Модульность обеспечивается организацией кода и правилами зависимостей, а не отдельными процессами или сервисами.

## 3. High-Level Architecture

\`\`\`text
Browser
   |
 HTTPS
   |
Reverse Proxy
   |
Next.js Application
   |
   |-- Public UI
   |-- Admin UI
   |-- Server Components
   |-- Server Actions
   |-- Application / Service Logic
   |
Data Access (Drizzle ORM)
   |
PostgreSQL
\`\`\`

### Development Environment

- Development host: Windows 11; Next.js runs locally through Node.js.
- Rancher Desktop provides the local container environment through WSL2.
- Rancher Desktop uses the Moby (`dockerd`) runtime to provide Docker CLI and Docker Compose compatibility.
- PostgreSQL runs in a container managed by Docker Compose.
- PostgreSQL data is stored in a Docker Named Volume and survives container recreation.
- Kubernetes is disabled and is not used by this project.
- Docker Desktop is not part of the local development environment.

### Local Deployment Environment (Phase 09, planned)

- A separate production-like Docker Compose project on the existing Rancher Desktop / WSL2 / Moby environment, after the functional and tested local MVP.
- Next.js, PostgreSQL and Nginx run as containers with independent networks, database, persistent volume and environment variables; preserve the development database.
- Only Nginx is published on loopback; application and database ports remain internal. Local TLS uses test certificates. No new VM, extra WSL distribution, privileged containers or changes to corporate security settings are required.
- The deployment configuration is intended to be portable to the real VPS; cloud DNS, server administration and public TLS are deferred to Phase 10.

### Production Environment (Phase 10, planned)

- Next.js, PostgreSQL and Nginx run on an Ubuntu VPS in containers managed by Docker Engine and Docker Compose.
- PostgreSQL is not published directly to the internet; persistent data is stored in a Docker volume.
- Public application access is provided through HTTPS.
- Rancher Desktop is a local development tool and is not used on the VPS.

## 4. Application Layers

### 4.1. Presentation Layer

Отвечает за маршруты, композицию страниц и пользовательский интерфейс.

Основные части:

- \`src/app/\` — маршрутизация, layouts, страницы и Next.js file conventions.
- \`src/components/ui/\` — UI primitives, включая shadcn/ui.
- \`src/components/shared/\` — общие компоненты приложения.
- \`src/modules/*/components/\` — компоненты конкретных бизнес-функций.

Presentation Layer не содержит SQL-запросов и не реализует бизнес-правила бронирования.

### 4.2. Server Entry Points

Серверные операции доступны через контролируемые точки входа:

- Server Components — получение данных для серверного рендеринга страниц.
- Server Actions — операции изменения данных, инициируемые интерфейсом.
- Route Handlers — собственные HTTP endpoints только при появлении конкретной необходимости.

Server Actions и Route Handlers не должны содержать основную бизнес-логику. Они валидируют входные данные, проверяют необходимые права доступа, вызывают соответствующие сервисы и формируют ответ.

### 4.3. Service Layer

Содержит прикладные сценарии и бизнес-правила.

Примеры:

- Получение каталога автомобилей.
- Проверка доступности автомобиля.
- Расчёт стоимости аренды.
- Создание заявки.
- Подтверждение, отклонение и отмена бронирования.
- Изменение периода бронирования.

Service Layer не зависит от React-компонентов и не отвечает за отображение UI.

### 4.4. Data Access Layer

Содержит функции чтения и изменения данных через Drizzle ORM.

Примеры:

- Получение активных автомобилей.
- Получение бронирований за период.
- Создание записи бронирования.
- Изменение статуса и периода.

Для MVP используем простые функции запросов и изменений. Отдельные Repository-классы и интерфейсы не вводим без практической необходимости.

### 4.5. Infrastructure

- \`src/db/\` — подключение Drizzle и описание схемы БД.
- \`src/lib/\` — общие технические утилиты и инфраструктурные helpers.
- \`drizzle/\` в корне проекта — SQL migrations и metadata Drizzle Kit.
- Environment Variables — конфигурация окружений и секреты.

## 5. Server and Client Components

### Server Components

Server Components используются по умолчанию.

Подходят для:

- Получения данных из Service Layer.
- Первоначального отображения каталога и карточки автомобиля.
- Получения списка и деталей бронирований.
- Серверного рендеринга страниц и layouts.

Server Components могут обращаться к серверным сервисам напрямую. Создавать внутренний HTTP API только для вызова собственного кода не требуется.

### Client Components

Client Components используются там, где необходима интерактивность:

- React state и lifecycle hooks.
- Обработчики событий.
- Интерактивный календарь.
- Формы и клиентская валидация.
- Dialog, Dropdown и другие интерактивные элементы.

Не переводим целую страницу в Client Component только из-за наличия на ней одного интерактивного элемента. Клиентскую границу размещаем как можно ближе к интерактивной части.

Client Components не обращаются напрямую к PostgreSQL, Drizzle или секретам сервера.

### Server-only modules

Модули, которые должны выполняться только на сервере (например, Data Access и серверные Services), защищаются импортом:

\`\`\`ts
import 'server-only';
\`\`\`

Общие Zod-схемы могут использоваться на сервере и клиенте, если они не импортируют серверные зависимости.

## 6. Server Actions and Route Handlers

### Server Actions

Server Actions — основной механизм изменения данных из UI в рамках MVP.

Примеры:

- Создание заявки.
- Подтверждение бронирования.
- Отклонение заявки.
- Отмена бронирования.
- Изменение периода аренды.

Каждая Server Action:

1. Принимает недоверенные входные данные.
2. Валидирует их на сервере с помощью Zod.
3. Проверяет авторизацию для административных операций.
4. Вызывает Service Layer.
5. Возвращает сериализуемый результат операции.

Данные, отправленные браузером, не считаются доверенными. Сервер самостоятельно определяет тариф, итоговую стоимость, допустимый статус и доступность автомобиля.

Проверка прав в Admin Layout не заменяет проверку прав на серверной операции.

### Route Handlers

Собственные Route Handlers не входят в обязательную архитектуру MVP. Отдельный REST API для каталога и бронирований не создаётся.

Route Handler добавляется, если появляется конкретный HTTP use case, например:

- Webhook от внешней системы.
- HTTP endpoint для внешнего клиента.
- Endpoint, необходимый выбранной библиотеке аутентификации.

Для первоначального чтения данных используем Server Components. Если реализация календаря покажет необходимость независимой асинхронной загрузки через HTTP, решение о Route Handler пересматривается отдельно.

## 7. Business Modules

### 7.1. Cars

Ответственность:

- Получение каталога активных автомобилей.
- Получение информации об автомобиле.
- Фильтрация автомобилей.
- Car-specific validation и queries.

Управление автопарком (полный CRUD) не входит в MVP.

### 7.2. Bookings

Ответственность:

- Создание заявок.
- Проверка доступности.
- Публичные интервалы занятости.
- Расчёт стоимости.
- Управление статусами.
- Подтверждение и отмена.
- Изменение периода бронирования.

Availability и Pricing остаются частью модуля bookings. Отдельные модули для них на MVP не создаются.

UI-компоненты бронирования разделяются по контексту использования:

- \`components/public/\`
- \`components/admin/\`

### 7.3. Auth

Ответственность:

- Authentication и Session Management.
- Получение текущей сессии.
- Проверка прав администратора.
- Sign in / Sign out.

Выбор Better Auth или Auth.js пока не сделан. Внутренняя структура модуля уточняется после выбора библиотеки.

### Почему нет отдельного модуля admin

Admin — это отдельная пользовательская область и набор маршрутов, но не самостоятельная бизнес-область в текущем MVP.

Административные страницы находятся в \`app/(admin)/\`, административные UI-компоненты — внутри соответствующих бизнес-модулей. Операции над бронированиями принадлежат модулю bookings, проверка прав — модулю auth.

Отдельный \`modules/admin\` может появиться в будущем, если возникнет самостоятельная административная бизнес-функциональность.

## 8. Project Structure

Предлагаемая структура. Не все файлы и поддиректории создаются заранее: они добавляются по мере реализации соответствующей функциональности.

\`\`\`text
rent-car/
├── drizzle/                         # Drizzle SQL migrations
├── public/                           # Static assets
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Root Layout
│   │   ├── globals.css
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   ├── (public)/
│   │   │   ├── layout.tsx            # Public Header / Footer
│   │   │   ├── page.tsx
│   │   │   ├── cars/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   └── booking/
│   │   │       ├── page.tsx
│   │   │       └── success/page.tsx
│   │   └── (admin)/
│   │       └── admin/
│   │           ├── login/page.tsx
│   │           └── (protected)/
│   │               ├── layout.tsx    # Protected Admin Layout
│   │               ├── page.tsx
│   │               └── bookings/
│   │                   ├── page.tsx
│   │                   └── [id]/page.tsx
│   ├── components/
│   │   ├── ui/                       # shadcn/ui primitives
│   │   └── shared/                   # Shared application UI
│   ├── modules/
│   │   ├── cars/
│   │   │   ├── components/
│   │   │   ├── data/
│   │   │   ├── services/
│   │   │   └── schemas/
│   │   ├── bookings/
│   │   │   ├── actions/
│   │   │   ├── components/
│   │   │   │   ├── public/
│   │   │   │   └── admin/
│   │   │   ├── data/
│   │   │   ├── services/
│   │   │   └── schemas/
│   │   └── auth/                     # Structure after Auth library choice
│   ├── db/
│   │   ├── index.ts
│   │   └── schema/
│   └── lib/                          # Shared technical utilities
├── tests/                            # Unit / Integration / E2E tests
├── drizzle.config.ts
├── next.config.ts
├── tsconfig.json
├── .env.example
└── package.json
\`\`\`

### Next.js Route Groups

- \`(public)\` groups public pages and provides Public Layout.
- \`(admin)\` groups administrative routes.
- \`(protected)\` separates protected Admin Layout from \`/admin/login\`.

Route Group names in parentheses are not included in the URL. The resulting URLs remain those defined in \`UI_UX.md\`.

Route Groups organize routes; they do not enforce authorization by themselves.

## 9. Module Boundaries and Dependencies

Rules:

1. \`app\` may compose functionality from business modules.
2. Business modules do not import files from \`app\`.
3. \`cars\` and \`bookings\` do not import each other's internal implementation.
4. Booking-specific queries may read the required car fields through the bookings Data Access Layer and shared Drizzle schema. This does not make bookings depend on the Cars UI or service implementation.
5. Administrative booking operations use the server-side authorization API from \`auth\`.
6. \`auth\` does not depend on \`bookings\` or \`cars\`.
7. \`db\` does not depend on business modules or UI.
8. Shared UI components do not import business modules.
9. Cyclic dependencies are not allowed.

If a future requirement makes cross-module orchestration more complex, revisit the boundary rather than adding duplicated business logic or a generic abstraction prematurely.

## 10. Data Access Organization

Data Access functions are grouped by business module.

Examples:

\`\`\`text
modules/cars/data/
└── car.queries.ts

modules/bookings/data/
├── booking.queries.ts
├── booking.mutations.ts
└── availability.queries.ts
\`\`\`

- Queries read data.
- Mutations insert or update data.
- Services orchestrate these functions and enforce business rules.
- Repository classes are not required for the current project size.

Drizzle table definitions live in \`src/db/schema/\`; generated SQL migrations live in the root \`drizzle/\` directory.

Database schema, indexes, constraints and the concurrency-control design are specified in [DATABASE.md](DATABASE.md). Drizzle uses node-postgres (pg) and server-side connection pooling. Phase 04.3–04.5 are complete locally: the server-only connection module and shared TypeScript schema are implemented, and the initial and custom SQL migrations have been applied and verified. Drizzle Kit and runtime Drizzle consume the same TypeScript schema. The partial GiST exclusion constraint (`bookings_no_confirmed_overlap`) is installed through tracked custom SQL with `btree_gist` and a 60-minute buffer. It is not represented in the TypeScript schema or snapshots. The complete physical schema is reproduced through the committed migration history; do not use schema push or GUI DDL changes as a substitute. Phase 04.6 is complete locally (implementation commit `74f10e6e`): development seed, standalone fixture validation and basic/advanced real Drizzle read queries are implemented under `scripts/`, reusing the server-only db module. Seed uses guarded atomic insertion into empty local business tables; sample data is not part of schema migrations or production deployment. Phase 04.7 implements the server-only Bookings transaction core (source commit `458d189`): `data/availability.queries.ts`, `data/booking.queries.ts`, `data/booking.mutations.ts`, and `services/booking.transactions.ts`, `booking.locking.ts`, `booking.pricing.ts`, `booking.errors.ts`. The transaction service owns orchestration and READ COMMITTED transaction boundaries; Data Access functions reuse the transaction executor. Existing bookings follow Car → Booking row-lock order with a re-read. `src/db/types.ts` derives `DbTransaction` from Drizzle. PostgreSQL exclusion remains the final safeguard for confirmed overlap. See DATABASE.md for implementation and verification status. Final local verification and review are pending; Server Actions, authorization, DTOs and boundary validation are not implemented by this core. Future car availability mutations must honor the same locking protocol.

## 11. Naming and Imports

| Element | Convention | Example |
|---|---|---|
| Directories | kebab-case | \`bookings/\` |
| Files | kebab-case | \`booking-form.tsx\` |
| React components | PascalCase | \`BookingForm\` |
| Functions and variables | camelCase | \`createBooking\`, \`pickupDate\` |
| Types and interfaces | PascalCase | \`BookingInput\` |
| Zod schemas | camelCase + Schema | \`bookingSchema\` |
| Constants | UPPER_SNAKE_CASE | \`BUFFER_TIME_MINUTES\` |

File suffixes describe responsibility:

- \`.actions.ts\` — Server Actions.
- \`.service.ts\` — application/business operations.
- \`.queries.ts\` — data reads.
- \`.mutations.ts\` — data writes.
- \`.schema.ts\` — Zod schemas.

Use the \`@/\` alias for imports from \`src/\`. Prefer direct imports over large barrel \`index.ts\` files so module and server/client boundaries remain explicit.

## 12. Error Handling

### Expected errors

Expected errors are normal outcomes of application operations. They are returned as serializable, typed results rather than thrown as unexpected exceptions.

Examples:

- Validation failure.
- Car unavailable or inactive.
- Booking conflict.
- Invalid status transition.
- Operation not allowed for the current booking state.

Validation uses Zod. Field-level validation details are returned to the form; domain errors use stable error codes and safe messages.

### Unexpected errors

Unexpected errors indicate technical failures or bugs, for example a database connection failure or an unhandled programming error.

- Do not convert an unexpected database/programming failure into a misleading business result.
- Log technical details on the server.
- Do not expose SQL, stack traces, secrets or unnecessary personal data to the user.
- Use Next.js Error Boundaries (\`error.tsx\`) for uncaught errors during rendering.
- Errors from client event handlers or manually invoked async operations must be handled at that call site; do not assume Error Boundaries catch every event-handler error.

### Next.js conventions

- \`notFound()\` and \`not-found.tsx\` — resource does not exist.
- \`redirect()\` — navigation, for example to Admin Login when no valid session exists.
- \`error.tsx\` — fallback UI for uncaught errors in a route segment.
- \`loading.tsx\` and Suspense — loading UI for route segments and asynchronous content.
- Local pending/error states — forms, calendar and interactive actions.

Expected errors from Server Actions are returned to the UI. Unexpected exceptions are logged and handled without exposing internal details. Exact action/UI integration will follow the selected React/Next.js APIs during implementation.

## 13. Security Principles

- All input from the browser is untrusted.
- Validate all server inputs with Zod.
- Calculate the authoritative price on the server.
- Determine booking status transitions on the server.
- Check Admin authorization on every protected server operation, not only in the layout.
- Do not expose customer contact details in public responses.
- Keep secrets in environment variables, never in source control.
- Protect server-only modules with \`server-only\`.
- Enforce booking data integrity in PostgreSQL; application checks alone are not sufficient for concurrent operations.

## 14. Testing Boundaries

- Unit Tests: pure business rules such as pricing, date validation and status transitions.
- Integration Tests: Services and Data Access with a test database.
- End-to-End Tests: public booking and Admin workflows using Playwright.

Testing tools are Vitest and Playwright as specified in \`PROJECT.md\`.

## 15. Decisions Deferred

The following decisions are intentionally outside this architecture baseline:

- Better Auth or Auth.js.
- Final local verification, review and application integration of the implemented transaction and concurrency-control core (Phase 04.7 / Phase 06; DATABASE.md).
- Calendar's final client/server data-loading interaction.
- Cache and revalidation policy.
- Detailed production-like Docker Compose and Nginx configuration (Phase 09), VPS provider and public TLS (Phase 10). Nginx selection is accepted (ADR-024).
- Image storage and email provider.

These are resolved when the relevant implementation phase requires them. This document does not override open questions in \`REQUIREMENTS.md\`.

## 16. Official References

- [Next.js — Project Structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js — Mutating Data](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Next.js — Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js — Error Handling](https://nextjs.org/docs/app/getting-started/error-handling)
- [Drizzle ORM — Migrations](https://orm.drizzle.team/docs/migrations)
