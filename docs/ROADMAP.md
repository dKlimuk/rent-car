# Car Rental — Development Roadmap

## 1. Overview

Дорожная карта определяет последовательность разработки учебного Fullstack-приложения Car Rental.

Основные принципы:

- Incremental Development.
- Learning First.
- MVP First.
- Local MVP First: functional and tested local MVP before containerization and public deployment.
- Production-oriented Development.
- Documentation-driven Development.

Каждый этап должен иметь понятную цель, практические задачи, ожидаемый результат и Definition of Done.

Дорожная карта может корректироваться по мере развития проекта.

### Status Legend

- `TODO` — этап не начат.
- `IN PROGRESS` — этап в работе.
- `DONE` — этап завершён.
- `BLOCKED` — этап заблокирован.
- `DEFERRED` — этап отложен.

## 2. Roadmap Overview

| Phase | Name | Status |
| --- | --- | --- |
| 00 | Project Initiation | IN PROGRESS |
| 01 | Discovery & Requirements | TODO |
| 02 | UI/UX & Wireframing | DONE |
| 03 | Architecture & Project Setup | DONE |
| 04 | Database & Drizzle | IN PROGRESS |
| 05 | Frontend Development | IN PROGRESS |
| 06 | Backend & Booking Logic | TODO |
| 07 | Authentication & Authorization | TODO |
| 08 | Testing & Quality | TODO |
| 09 | Containerization & Local Deployment | TODO |
| 10 | VPS Deployment, CI/CD & Production | TODO |
| 11 | Post-MVP Improvements | DEFERRED |

## Phase 00 — Project Initiation

### Goal

Определить концепцию проекта, учебные цели, предварительный технологический стек и подход к разработке.

### Tasks

- [x] Определить концепцию продукта.
- [x] Выбрать функциональный референс.
- [x] Определить учебные цели.
- [x] Согласовать основной технологический стек.
- [x] Создать проект в ChatGPT.
- [x] Настроить инструкции проекта ChatGPT.
- [x] Создать локальную папку проекта.
- [x] Подготовить PROJECT.md.
- [ ] Подготовить ROADMAP.md.
- [ ] Инициализировать Git-репозиторий.
- [ ] Создать репозиторий на GitHub.
- [ ] Добавить проектную документацию в репозиторий.
- [ ] Добавить актуальную документацию в проект ChatGPT.

### Deliverables

- PROJECT.md
- ROADMAP.md
- GitHub repository
- ChatGPT project instructions

### Definition of Done

Концепция проекта определена, документация сохранена в Git, подготовлено окружение для дальнейшего планирования.

## Phase 01 — Discovery & Requirements

### Goal

Определить, какую функциональность должно предоставлять приложение и какие бизнес-правила необходимо реализовать.

### Tasks

- [ ] Проанализировать функциональность CityCars.
- [ ] Определить пользовательские роли.
- [ ] Описать User Stories.
- [ ] Описать основные User Flows.
- [ ] Определить структуру публичной части приложения.
- [ ] Определить требования к административной панели.
- [ ] Определить жизненный цикл бронирования.
- [ ] Определить статусы бронирований.
- [ ] Определить правила доступности автомобилей.
- [ ] Определить правила пересечения периодов аренды.
- [ ] Определить правила расчёта стоимости.
- [ ] Определить необходимые контактные данные клиента.
- [ ] Определить функциональные требования.
- [ ] Определить нефункциональные требования.
- [ ] Согласовать окончательные границы MVP.
- [ ] Определить Acceptance Criteria.

### Deliverables

- REQUIREMENTS.md
- User Stories
- User Flows
- Sitemap
- Booking Lifecycle
- MVP Scope

### Definition of Done

Определены требования к приложению, основные пользовательские сценарии и критические бизнес-правила. Границы MVP согласованы.

## Phase 02 — UI/UX & Wireframing

### Goal

Спроектировать структуру интерфейса без избыточной визуальной проработки.

### Tasks

- [x] Выбрать Low-fidelity Wireframes в ChatGPT; отдельный проект Figma не обязателен.
- [x] Определить структуру навигации.
- [x] Подготовить Wireframe каталога.
- [x] Подготовить Wireframe страницы автомобиля.
- [x] Подготовить Wireframe формы бронирования.
- [x] Подготовить Wireframe экрана успешной отправки заявки.
- [x] Подготовить Wireframe страницы авторизации администратора.
- [x] Подготовить Wireframe списка заявок.
- [x] Подготовить Wireframe деталей бронирования.
- [x] Продумать мобильную версию основных экранов.
- [x] Определить необходимые UI-компоненты.
- [ ] Выбрать базовые цвета и типографику при реализации.
- [x] Подготовить концепцию публичного календаря и отдельной страницы бронирования.
- [ ] Перенести актуальные документы в Git и подтвердить рабочие UX-решения.

### Deliverables

- UI_UX.md (working baseline)
- Low-fidelity Wireframes
- UI Components List
- Responsive Layout Concept

### Definition of Done

Основные пользовательские сценарии представлены в виде понятных прототипов. Можно начинать разработку без необходимости детальной визуальной проработки.

## Phase 03 — Architecture & Project Setup

### Goal

Спроектировать архитектуру приложения и подготовить базовое Development Environment.

### Tasks

- [x] Изучить архитектуру Next.js App Router на концептуальном уровне.
- [x] Определить границы Client и Server Components.
- [x] Определить назначение Server Actions и Route Handlers; собственные Route Handlers не обязательны для MVP.
- [x] Спроектировать структуру директорий.
- [x] Определить разделение UI, Business Logic и Data Access.
- [x] Определить правила именования и организации кода.
- [x] Определить базовый подход к обработке ошибок.
- [x] Создать Next.js-приложение в существующем Git-репозитории, сохранив `docs/`.
- [x] Настроить TypeScript.
- [x] Настроить Tailwind CSS.
- [x] Инициализировать shadcn/ui на Base UI и добавить базовые Button, Card и Input.
- [x] Настроить ESLint и форматирование с Prettier.
- [x] Настроить базовую структуру Environment Variables и правила Git ignore.
- [x] Создать .env.example.
- [x] Подготовить базовый README.md.
- [x] Проверить локальный запуск, ESLint, TypeScript и Production Build.

### Deliverables

- ARCHITECTURE.md
- DECISIONS.md
- README.md
- Working Next.js Application

### Definition of Done

Next.js-приложение запускается локально. Определена базовая архитектура, настроены инструменты разработки, отсутствуют ошибки сборки и проверки типов.

## Phase 04 — Database & Drizzle

### Goal

Получить практический опыт проектирования реляционной базы данных и работы с PostgreSQL.

### Tasks

- [x] Проверить доступность WSL2 и аппаратной виртуализации.
- [x] Установить и настроить Rancher Desktop на Windows 11 с WSL2 backend.
- [x] Выбрать Moby (`dockerd`) как Container Runtime; отключить Kubernetes.
- [x] Изучить основы Docker CLI и Docker Compose.
- [x] Запустить PostgreSQL в контейнере через Docker Compose.
- [x] Настроить Docker Named Volume и проверить сохранность данных при пересоздании контейнера.
- [x] Изучить подключение к PostgreSQL.
- [x] Спроектировать Entity Relationship Diagram.
- [x] Определить таблицы и связи.
- [x] Определить типы данных.
- [x] Определить Primary Keys и Foreign Keys.
- [x] Определить Constraints и Indexes.
- [x] Установить Drizzle ORM, pg, Drizzle Kit и dev-зависимости локально (подтверждено пользователем).
- [x] Настроить Drizzle ORM.
- [x] Настроить Drizzle Kit и проверить подключение из TypeScript.
- [x] Реализовать Drizzle schema: cars, bookings, ENUM, keys, CHECK constraints и B-tree indexes; проверить SQL export и интеграцию.
- [x] Реализовать permanent Exclusion Constraint через tracked SQL migration.
- [x] Создать и применить миграции; проверить физическую схему, основные ограничения, rollback и повторное применение.
- [x] Подготовить воспроизводимые development Seed Data, проверку и безопасное транзакционное наполнение пустой БД.
- [x] Реализовать и проверить получение автомобилей и бронирований из БД через учебные Drizzle read queries (SELECT, фильтрация, сортировка, JOIN, агрегирование).
- [ ] Изучить транзакции.
- [x] Спроектировать механизм предотвращения конфликтующих бронирований; проверить границу Buffer Time на временной таблице.
- [x] Реализовать транзакционное ядро Bookings, availability query, Car → Booking locking и проверочные скрипты (source `458d189`).
- [ ] Подтвердить результаты финального локального прогона Phase 04.7 и провести Code Review.
- [ ] Согласовать оставшиеся предложенные бизнес-правила; подробный Booking Architecture & Code Walkthrough (04.7.7) отложен по просьбе пользователя.

### Iterations

- 04.1 Local PostgreSQL Environment — DONE (local).
- 04.2 Database Design & ER Diagram — DONE (design and boundary experiment; see [DATABASE.md](DATABASE.md)).
- 04.3 Drizzle ORM & Drizzle Kit — DONE (configuration and TypeScript connection smoke test verified locally).
- 04.4 Database Schema Implementation — DONE (two tables, four ENUM types, keys, eight CHECK constraints, three additional B-tree indexes, SQL export and runtime schema integration verified locally).
- 04.5 SQL Migrations — DONE (local; migration artifacts and npm scripts in `027f1147`). Initial and custom migrations applied; physical schema, basic exclusion boundary, CHECK and FK behavior, rollback and repeat migration verified in the local workflow.
- 04.6 Seed Data & Queries — DONE (local; implementation in `74f10e6e`). Development seed: 15 cars, 30 bookings; validation, guarded atomic insertion, repeat-run rejection, basic and advanced read queries verified locally (user-reported). See [DATABASE.md](DATABASE.md).
- 04.7 Transactions & Concurrency — IMPLEMENTED (source `458d189`); final runtime verification and review pending. Five booking operations, pricing, availability, error mapping, row locking and verification scripts are in main. Detailed walkthrough deferred. See [DATABASE.md](DATABASE.md).

### Deliverables

- Database Schema
- ER Diagram
- SQL Migrations
- Seed Scripts
- Local PostgreSQL Environment

### Definition of Done

Приложение подключается к PostgreSQL через Drizzle ORM. База данных может быть воспроизведена с помощью миграций и заполнена тестовыми данными.

## Phase 05 — Frontend Development

### Goal

Реализовать публичную часть приложения и пользовательские интерфейсы.

### Tasks

- [ ] Реализовать Root Layout.
- [ ] Реализовать Header и Footer.
- [ ] Реализовать навигацию.
- [ ] Реализовать каталог автомобилей.
- [ ] Реализовать Car Card.
- [ ] Подключить реальные данные из PostgreSQL.
- [ ] Реализовать фильтрацию автомобилей.
- [ ] Реализовать страницу автомобиля.
- [ ] Реализовать отображение фотографий.
- [ ] Реализовать выбор дат аренды.
- [ ] Реализовать универсальный маршрут /booking и query parameters.
- [ ] Реализовать публичный календарь и просмотр свободных интервалов.
- [ ] Реализовать Booking Form.
- [ ] Настроить React Hook Form.
- [ ] Реализовать валидацию через Zod.
- [ ] Реализовать интерфейс отображения стоимости.
- [ ] Реализовать Loading States.
- [ ] Реализовать Empty States.
- [ ] Реализовать Error States.
- [ ] Реализовать Responsive Design.
- [ ] Проверить базовую доступность интерфейса.

### Iterations

- 05.1 Frontend Architecture & Implementation Planning — NEXT; review UI/UX, requirements, existing components and source structure before implementation.

### Deliverables

- Public Layout
- Car Catalog
- Car Details Page
- Booking Form
- Responsive UI

### Definition of Done

Пользователь может просматривать реальные данные автомобилей, использовать фильтры, выбирать даты и взаимодействовать с формой бронирования. Полноценная серверная обработка бронирований реализуется на следующем этапе.

## Phase 06 — Backend & Booking Logic

### Goal

Реализовать серверную бизнес-логику бронирования автомобилей.

Reuse the Phase 04.7 transaction core; do not reimplement existing operations. Complete outstanding local verification, Code Review and business-policy agreement before accepting its integration in Phase 06. Implement boundary validation, DTO serialization, public calendar queries, Server Actions and remaining functionality; protect admin operations in Phase 07.

### Tasks

- [ ] Завершить оставшиеся проверки Phase 04.7 и согласовать открытые бизнес-правила.
- [ ] Интегрировать существующий Service Layer и транзакционное ядро (не дублировать реализацию).
- [ ] Реализовать получение данных автомобиля.
- [ ] Реализовать серверную проверку дат.
- [ ] Реализовать проверку доступности автомобиля.
- [ ] Реализовать получение публичных интервалов занятости по автомобилю и месяцу без персональных данных.
- [ ] Реализовать атомарное изменение периода с сохранением тарифа и статуса.
- [ ] Реализовать расчёт стоимости.
- [ ] Реализовать серверную валидацию контактных данных.
- [ ] Реализовать создание заявки.
- [ ] Реализовать сохранение заявки в PostgreSQL.
- [ ] Реализовать управление статусами бронирований.
- [ ] Реализовать предотвращение пересекающихся подтверждённых бронирований.
- [ ] Обеспечить целостность данных при конкурентных запросах.
- [ ] Реализовать обработку ошибок.
- [ ] Подключить серверную логику к публичному интерфейсу.
- [ ] Добавить тесты критических бизнес-правил.

### Deliverables

- Booking Service
- Availability Service
- Pricing Logic
- Server Actions / Route Handlers
- Booking Persistence
- Database Integrity Constraints

### Definition of Done

Пользователь может отправить заявку на бронирование. Заявка сохраняется в базе данных. Стоимость и доступность проверяются на сервере. Реализованы механизмы предотвращения конфликтующих подтверждённых бронирований.

## Phase 07 — Authentication & Authorization

### Goal

Реализовать защищённую административную панель для управления бронированиями.

### Tasks

- [ ] Сравнить Better Auth и Auth.js.
- [ ] Выбрать библиотеку аутентификации.
- [ ] Настроить Authentication.
- [ ] Настроить Session Management.
- [ ] Определить безопасный способ создания администратора.
- [ ] Реализовать Authorization.
- [ ] Реализовать защиту административных страниц.
- [ ] Реализовать проверку прав доступа на сервере.
- [ ] Создать Admin Layout.
- [ ] Реализовать Login Page.
- [ ] Реализовать Logout.
- [ ] Реализовать список бронирований.
- [ ] Реализовать просмотр деталей заявки.
- [ ] Реализовать фильтрацию по статусам.
- [ ] Реализовать подтверждение бронирования.
- [ ] Реализовать отмену бронирования.
- [ ] Реализовать отклонение заявки и Dialog изменения периода.
- [ ] Проверить обработку конфликтующих заявок.
- [ ] Проверить невозможность доступа к административным операциям без авторизации.

### Deliverables

- Authentication System
- Protected Admin Area
- Bookings Management
- Booking Status Management

### Definition of Done

Администратор может авторизоваться, просматривать заявки, подтверждать и отменять бронирования. Неавторизованные пользователи не имеют доступа к административным данным и операциям.

Основной пользовательский и административный сценарии работают end-to-end.

## Phase 08 — Testing & Quality

### Goal

Проверить корректность работы приложения, безопасность и качество реализации.

### Tasks

- [ ] Настроить Vitest.
- [ ] Настроить отдельное тестовое окружение.
- [ ] Настроить тестовую базу данных.
- [ ] Реализовать Unit Tests для расчёта стоимости.
- [ ] Реализовать Unit Tests для проверки дат.
- [ ] Реализовать тесты переходов между статусами.
- [ ] Реализовать Integration Tests для Booking Service.
- [ ] Реализовать тесты ограничений базы данных.
- [ ] Проверить конкурентное подтверждение бронирований.
- [ ] Проверить изменение периода, календарь, Buffer Time и ошибки загрузки.
- [ ] Настроить Playwright.
- [ ] Реализовать E2E-тест публичного сценария бронирования.
- [ ] Реализовать E2E-тест административного сценария.
- [ ] Проверить Authentication & Authorization.
- [ ] Проверить обработку ошибочных входных данных.
- [ ] Проверить Responsive Design.
- [ ] Проверить Accessibility.
- [ ] Провести Code Review.
- [ ] Выполнить необходимый рефакторинг.

### Deliverables

- Unit Tests
- Integration Tests
- E2E Tests
- Quality Review

### Definition of Done

Критические бизнес-правила и основные пользовательские сценарии покрыты автоматизированными тестами. Все обязательные проверки проходят успешно. Критические ошибки устранены.

Тестирование выполняется также на предыдущих этапах, а не только в рамках данной фазы.

## Phase 09 — Containerization & Local Deployment

### Goal

После реализации и проверки локального MVP создать воспроизводимое production-like окружение в существующем Rancher Desktop (Windows 11 / WSL2 / Moby), без аренды VPS, дополнительной VM, нового WSL-дистрибутива или Kubernetes.

### Tasks

- [ ] Изучить Linux Basics и Bash в отдельном непривилегированном учебном контейнере; не изменять служебное окружение Rancher Desktop.
- [ ] Углубить понимание Docker Engine, images, containers, layers и build cache.
- [ ] Создать Dockerfile Next.js и .dockerignore; изучить multi-stage builds, standalone output и non-root runtime.
- [ ] Создать отдельный production-like Docker Compose project: Next.js, PostgreSQL и Nginx.
- [ ] Настроить Docker Networks, внутренний Docker DNS, loopback-only опубликованные порты, отдельные secrets и environment variables.
- [ ] Настроить отдельный PostgreSQL persistent volume и проверить сохранность данных при пересоздании контейнеров.
- [ ] Выполнить существующие tracked SQL migrations на отдельной лабораторной БД; не использовать development seed или проверочные скрипты против production.
- [ ] Настроить Nginx reverse proxy, HTTP и локальный HTTPS с тестовым сертификатом; не менять системное хранилище доверия или hosts без разрешения.
- [ ] Проверить доступность приложения локально, health checks, logs и отсутствие опубликованного порта БД.
- [ ] Проверить обновление и rollback приложения, backup и restore PostgreSQL в отдельной БД, диагностику сбоев.
- [ ] Задокументировать процесс сборки, миграций, запуска, проверки и восстановления в DEPLOYMENT.md.

### Iterations

- 09.1 Deployment Strategy & Environment Selection — strategy agreed; recheck environment before implementation.
- 09.2 Linux Basics & Bash.
- 09.3 Docker Architecture & Fundamentals.
- 09.4 Docker Images, Containers & Layers.
- 09.5 Next.js Dockerfile & Multi-stage Build.
- 09.6 Production Docker Compose.
- 09.7 Docker Networking & Persistent Storage.
- 09.8 PostgreSQL & Production Migrations.
- 09.9 Nginx & Reverse Proxy.
- 09.10 HTTP, DNS & Local HTTPS.
- 09.11 Deployment, Backup, Rollback & Troubleshooting.
- 09.12 Documentation & Phase Review.

### Deliverables

- Dockerfile and .dockerignore
- Production-like Docker Compose configuration
- Nginx configuration
- Local HTTP / HTTPS deployment
- Verified backup, restore and rollback procedure
- DEPLOYMENT.md

### Definition of Done

Протестированный MVP работает локально в контейнерах Next.js, PostgreSQL и Nginx, независимо от Development Environment. Сборка, миграции, локальный HTTP/HTTPS, сохранность данных, восстановление и rollback проверены и задокументированы. Публичный доступ и администрирование VPS не входят в критерии Phase 09; они перенесены в Phase 10.

## Phase 10 — VPS Deployment, CI/CD & Production

### Goal

Развернуть проверенный контейнеризированный MVP на реальном Ubuntu VPS, освоить администрирование Linux-сервера и автоматизировать доставку приложения.

### Tasks

- [ ] Выбрать VPS-провайдера и тариф, создать сервер с Ubuntu LTS.
- [ ] Изучить администрирование Linux Server, systemd, SSH и SSH keys; настроить отдельного пользователя, права и безопасный доступ.
- [ ] Настроить Firewall, обновления и базовую безопасность сервера; учитывать публикацию портов Docker.
- [ ] Самостоятельно установить Docker Engine и Docker Compose на VPS.
- [ ] Адаптировать и проверить Compose, Docker Networks, persistent volume и production secrets из Phase 09.
- [ ] Применить tracked SQL migrations и выполнить первый ручной деплой Next.js, PostgreSQL и Nginx.
- [ ] Настроить публичный домен, DNS, Nginx HTTPS через Let's Encrypt / Certbot и автоматическое продление сертификатов.
- [ ] Проверить внешнюю доступность HTTPS, отсутствие публичных портов Next.js/PostgreSQL и сохранность данных при пересоздании контейнеров.
- [ ] Изучить принципы CI/CD.
- [ ] Настроить GitHub Actions.
- [ ] Настроить автоматический запуск ESLint.
- [ ] Настроить Type Checking.
- [ ] Настроить запуск автоматизированных тестов.
- [ ] Настроить проверку Production Build.
- [ ] Настроить сборку Docker Image.
- [ ] Настроить GitHub Container Registry.
- [ ] Настроить безопасный автоматизированный деплой на VPS.
- [ ] Определить стратегию применения миграций.
- [ ] Определить стратегию Rollback.
- [ ] Настроить резервное копирование PostgreSQL.
- [ ] Проверить восстановление базы данных из резервной копии.
- [ ] Настроить базовое логирование.
- [ ] Настроить Health Check.
- [ ] Настроить ограничение размера логов.
- [ ] Проверить безопасность Production Environment.
- [ ] Проверить сохранность данных при обновлении приложения.
- [ ] Актуализировать README.md.
- [ ] Актуализировать DEPLOYMENT.md.
- [ ] Выполнить финальную проверку MVP.

### Deliverables

- Configured and secured Ubuntu VPS
- Public domain and HTTPS
- CI Pipeline
- CD Pipeline
- Docker Container Registry
- Production Application
- Backup & Restore Procedure
- Deployment Documentation

### Definition of Done

Приложение доступно на VPS через HTTPS. Сборка, проверки и деплой автоматизированы. Настроено резервное копирование и проверено восстановление данных. Процесс эксплуатации задокументирован.

## Phase 11 — Post-MVP Improvements

### Goal

Расширить функциональность проекта после завершения основного MVP.

### Backlog

- [ ] Email Notifications.
- [ ] Car Management CRUD.
- [ ] Image Upload & Storage.
- [ ] Fleet Availability Calendar.
- [ ] Advanced Booking Filters.
- [ ] Booking Statistics.
- [ ] Audit Log.
- [ ] Rate Limiting.
- [ ] Advanced Monitoring.
- [ ] Staging Environment.

Необходимые для безопасной эксплуатации ограничения публичных запросов должны быть реализованы до завершения MVP. Расширенные механизмы защиты могут быть добавлены позже.

Задачи выполняются после завершения MVP с учётом их учебной ценности и реальной необходимости.

## 3. Development Workflow

Для каждой крупной задачи используется следующий процесс:

1. Изучение требований.
2. Изучение необходимых технологий.
3. Обсуждение вариантов реализации.
4. Принятие технического решения.
5. Самостоятельная реализация.
6. Тестирование.
7. Code Review.
8. Рефакторинг при необходимости.
9. Обновление документации.
10. Commit.

## 4. Documentation Maintenance

В процессе разработки необходимо актуализировать:

- PROJECT.md — при изменении концепции или стека.
- REQUIREMENTS.md — при изменении требований.
- ARCHITECTURE.md — при изменении архитектуры.
- DECISIONS.md — при принятии значимых технических решений.
- DATABASE.md — при изменении схемы БД, ограничений и стратегии транзакций.
- ROADMAP.md — при изменении плана или завершении этапов.
- DEPLOYMENT.md — при изменении инфраструктуры.
- README.md — при изменении процесса локального запуска.

## 5. Current Progress

- Current focus: Phase 05 — Frontend Development (planning); Phase 04 final verification remains open.
- Status: Phase 03 — Architecture & Project Setup is DONE. The Next.js application and baseline local Development Environment are set up.
- Selected local container environment: Rancher Desktop on Windows 11 with WSL2, Moby (`dockerd`) and Docker Compose; Kubernetes is disabled. Installation and configuration verified locally, including PostgreSQL 18.7 and volume persistence.
- Completed in Phase 03:
  - High-Level Architecture and accepted Architecture Decision Records.
  - Server/Client boundaries and Server Actions / Route Handlers approach.
  - Project Structure, Module Boundaries, Naming Conventions and Error Handling baseline.
  - Next.js App Router application created in the existing Git repository; `docs/` preserved.
  - TypeScript and Tailwind CSS configured.
  - shadcn/ui initialized with Base UI; Button, Card and Input components added.
  - ESLint and Prettier configured, including Tailwind class sorting and VS Code formatting settings.
  - Environment Variables baseline and `.env.example` added; local secrets remain excluded from Git.
  - Root `README.md` prepared.
  - Local application startup, linting, TypeScript check and Production Build verified.
- Phase 04.1–04.4 completed locally; Drizzle setup and schema source committed to main (`e13791a`). See DATABASE.md. Maximum rental duration agreed: 45 days; creation/rescheduling validation implemented in Phase 04.7.
- Phase 04.5 completed locally; initial and custom migration artifacts committed to main (`027f1147`). See DATABASE.md for verification scope and commands.
- Phase 04.6 completed locally (2026-12-10); seed and read-query implementation committed to main (`74f10e6e`). All final local checks reported successful. No new dependencies or schema migrations.
- Phase 04.7 implementation and verification scripts committed to main (`458d189`, 2026-12-14). Final local run, review and outstanding business policies remain open. Walkthrough deferred by user.
- Next Step: 05.1 — Frontend Architecture & Implementation Planning. Keep the existing Development Environment. Complete remaining Phase 04 verification before accepting Phase 06 integration; do not reimplement the transaction core.
- Roadmap revised 2026-12-14: local MVP first (Phases 05–08), local containerization on Rancher Desktop in Phase 09, real VPS and CI/CD in Phase 10. Nginx selected; no hosting purchase now. See DECISIONS.md (ADR-022–025).
- Phase 00 and Phase 01 carry-over tasks remain open and must not be mistaken for completed work.
- Phase 02 UI/UX baseline is complete; visual tokens can be finalized during implementation.
