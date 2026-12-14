# Car Rental — Project Overview

## 1. Описание проекта

Car Rental — учебное Fullstack-веб-приложение для аренды автомобилей с публичным каталогом, системой бронирования и административной панелью.

Функциональный референс: https://citycars.by/

Проект не предполагает точного копирования функциональности или дизайна оригинального сайта.

## 2. Цели проекта

Основная цель — получение практического опыта полного цикла разработки и эксплуатации современного веб-приложения.

### Учебные цели

- Анализ требований и определение MVP.
- Проектирование пользовательских сценариев.
- Проектирование User Flows и Low-fidelity Wireframes без обязательного использования Figma.
- Проектирование архитектуры Fullstack-приложения.
- Разработка frontend и backend на Next.js.
- Проектирование реляционной базы данных.
- Работа с PostgreSQL и Drizzle ORM.
- Реализация бизнес-логики бронирования.
- Authentication & Authorization.
- Автоматизированное тестирование.
- Работа с Linux и VPS.
- Контейнеризация с использованием Docker.
- Настройка CI/CD.
- Эксплуатация, мониторинг и резервное копирование.

Приоритетом является понимание технологий и принципов их работы, а не скорость разработки.

## 3. Концепция продукта

Приложение состоит из двух основных частей:

- Публичная часть для клиентов сервиса аренды автомобилей.
- Закрытая административная панель для управления бронированиями.

### 3.1. Пользовательские роли

**Guest**

Неавторизованный пользователь, который может просматривать автомобили, проверять их доступность и отправлять заявки на бронирование.

**Admin**

Авторизованный пользователь, который может просматривать заявки на бронирование и управлять их статусами.

### 3.2. Основной пользовательский сценарий

1. Пользователь открывает каталог автомобилей.
2. Выбирает подходящий автомобиль.
3. Указывает период аренды.
4. Проверяет доступность автомобиля.
5. Получает расчёт стоимости аренды.
6. Заполняет контактные данные.
7. Отправляет заявку на бронирование.
8. Заявка сохраняется в базе данных.
9. Администратор просматривает заявку.
10. Администратор подтверждает или отменяет бронирование.
11. Подтверждённое бронирование влияет на доступность автомобиля для других пользователей.

База данных является основным источником информации об автомобилях и бронированиях.

Email-уведомления являются дополнительным каналом информирования и не заменяют административную панель.

## 4. Project Scope

Предварительные границы проекта. Детальные требования будут определены на этапе Discovery & Requirements.

### 4.1. MVP

**Публичная часть**

- Каталог автомобилей.
- Фильтрация автомобилей.
- Страница отдельного автомобиля.
- Выбор периода аренды.
- Публичный календарь доступности конкретного автомобиля.
- Проверка доступности автомобиля.
- Расчёт стоимости аренды.
- Форма бронирования.
- Подтверждение отправки заявки.

**Административная панель**

- Аутентификация администратора.
- Защищённые страницы.
- Список заявок на бронирование.
- Просмотр подробной информации о заявке.
- Подтверждение и отмена бронирования.

**Backend**

- Хранение данных в PostgreSQL.
- Серверная валидация данных.
- Серверный расчёт стоимости.
- Управление статусами бронирований.
- Предотвращение конфликтующих подтверждённых бронирований.
- Проверка прав доступа.

**Infrastructure**

- Развёртывание приложения на VPS.
- Rancher Desktop и Docker Compose для локальной разработки.
- Docker Engine и Docker Compose для Production.
- Reverse proxy.
- Доменное имя и HTTPS.
- Управление переменными окружения.
- CI/CD.
- Резервное копирование базы данных.
- Базовое логирование.

**Testing**

- Unit Tests.
- Integration Tests.
- End-to-End Tests для основных пользовательских сценариев.

### 4.2. Дополнительная функциональность

Функциональность, которую можно реализовать после завершения основного MVP:

- Email-уведомления.
- Управление автопарком через административную панель.
- CRUD-операции для автомобилей.
- Загрузка и управление фотографиями.
- Административный календарь занятости автопарка.
- Расширенная фильтрация заявок.
- Статистика бронирований.

### 4.3. Out of Scope

Функциональность, не входящая в текущие планы проекта:

- Онлайн-оплата.
- Регистрация клиентов.
- Личный кабинет клиента.
- Программа лояльности.
- Промокоды.
- Многоязычность.
- Сложная динамическая тарификация.
- Интеграция с внешними CRM.
- Мобильное приложение.
- Микросервисная архитектура.
- Kubernetes.

## 5. Technology Stack

### 5.1. Frontend

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Hook Form
- Zod

### 5.2. Backend

- Next.js Server Components
- Next.js Server Actions
- Next.js Route Handlers (optional; only for concrete HTTP use cases)
- Service Layer
- Drizzle ORM
- node-postgres (`pg`)
- Drizzle Kit
- PostgreSQL

Frontend и backend реализуются в рамках одного Fullstack-приложения на Next.js.

Отдельное backend-приложение на первом этапе не предусматривается.

### 5.3. Authentication & Authorization

Кандидаты:

- Better Auth
- Auth.js

Окончательный выбор будет сделан на этапе проектирования авторизации.

### 5.4. Infrastructure & DevOps

- Linux (Ubuntu LTS)
- VPS
- Rancher Desktop (Windows 11 + WSL2) для локальной разработки контейнеров
- Moby (dockerd) как Container Runtime в Rancher Desktop
- Docker Engine и Docker Compose на Production VPS
- Nginx
- DNS
- HTTPS
- Git
- GitHub
- GitHub Actions
- GitHub Container Registry
- PostgreSQL Backup & Restore

Основным способом размещения приложения является самостоятельный хостинг на VPS.

Vercel, Neon и Supabase могут использоваться для дополнительных экспериментов, но не являются обязательными компонентами архитектуры.

Docker Desktop не используется в локальном окружении проекта; вместо него выбран Rancher Desktop.

### 5.5. Testing

- Vitest
- Playwright

### 5.6. Design

- Low-fidelity Wireframes в ChatGPT; Figma или Excalidraw опциональны
- shadcn/ui
- Responsive Design

Дизайн является вспомогательным этапом разработки. Создание сложной дизайн-системы и детальная визуальная проработка не являются целями проекта.

## 6. High-Level Architecture

Приложение проектируется как монолитное Fullstack-приложение.

Предварительная схема:

```text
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
   |-- Server Logic
   |-- Authentication
   |
Drizzle ORM
   |
PostgreSQL
```

### Development Environment

- Development host: Windows 11; Next.js запускается локально через Node.js.
- Rancher Desktop предоставляет локальную container environment через WSL2.
- Container runtime в Rancher Desktop: Moby (`dockerd`).
- PostgreSQL запускается в контейнере и управляется через Docker Compose.
- Для PostgreSQL используется Docker Named Volume, чтобы данные сохранялись при пересоздании контейнера.
- Kubernetes отключён и не используется.
- Docker Desktop не используется.
- Конфигурация хранится в локальных переменных окружения.

### Local Deployment Environment (Phase 09, planned)

- После функционального и протестированного локального MVP: отдельный Docker Compose project в существующем Rancher Desktop (Moby, WSL2), без дополнительной VM.
- Next.js, PostgreSQL и Nginx работают в контейнерах, с отдельными от Development базой, volume, networks и environment variables.
- Публикуется только loopback-доступ к Nginx; PostgreSQL и Next.js не публикуются напрямую. Локальный HTTPS использует тестовые сертификаты.
- Реальный VPS, публичный DNS и публичный HTTPS отложены до Phase 10; корпоративные ограничения не обходятся.

### Production Environment (Phase 10, planned)

- Приложение развёртывается на Ubuntu VPS.
- Next.js, PostgreSQL и Nginx работают в Docker-контейнерах.
- Контейнеры управляются через Docker Engine и Docker Compose.
- Данные PostgreSQL сохраняются в persistent volume.
- База данных недоступна напрямую из интернета.
- Публичный доступ к приложению осуществляется через HTTPS.
- Rancher Desktop является локальным инструментом разработки и не используется на VPS.

Детали локального окружения и Production deployment описаны в `ARCHITECTURE.md` и `ROADMAP.md`.

## 7. Engineering Principles

- KISS — Keep It Simple, Stupid.
- YAGNI — You Aren't Gonna Need It.
- Separation of Concerns.
- Type Safety.
- Server-side Validation.
- Data Integrity.
- Security by Default.
- Incremental Development.
- Avoid Premature Optimization.
- Local MVP First: функциональный и протестированный MVP до контейнеризации и публичного деплоя.
- Documentation-driven Development.

Архитектурные решения должны соответствовать масштабу проекта и его учебным целям.

## 8. Project Documentation

| Документ          | Назначение                                   |
| ----------------- | -------------------------------------------- |
| `PROJECT.md`      | Концепция, цели и технологический стек       |
| `REQUIREMENTS.md` | Функциональные и нефункциональные требования |
| `ARCHITECTURE.md` | Архитектура приложения                       |
| `ROADMAP.md`      | Этапы разработки и текущий прогресс          |
| `DECISIONS.md`    | Архитектурные решения и их обоснование       |
| `DATABASE.md`     | Схема БД, ER Diagram и ограничения          |
| `DEPLOYMENT.md`   | Развёртывание и эксплуатация                 |
| `README.md`       | Описание приложения и локальный запуск       |

Документация хранится в Git-репозитории и актуализируется в процессе разработки.

Документ `UI_UX.md` фиксирует пользовательские сценарии, структуру экранов и подход к адаптивности.

## 9. Project Definition of Done

Проект считается завершённым, когда:

- Пользователь может просматривать каталог автомобилей.
- Пользователь может проверить доступность автомобиля.
- Пользователь может получить расчёт стоимости и отправить заявку.
- Заявки сохраняются в PostgreSQL.
- Администратор может авторизоваться и просматривать заявки.
- Администратор может подтверждать и отменять бронирования.
- Система предотвращает конфликтующие подтверждённые бронирования.
- Основные бизнес-правила проверяются автоматизированными тестами.
- Приложение развёрнуто на VPS и доступно через HTTPS.
- Настроен автоматизированный процесс сборки и деплоя.
- Настроено резервное копирование базы данных и проверено восстановление.
- Подготовлена документация по локальному запуску и эксплуатации.

## 10. Open Questions

Решения, которые необходимо принять в процессе разработки:

- Детальные бизнес-правила бронирования.
- Правила расчёта стоимости аренды.
- Финальная локальная проверка транзакционного ядра, Code Review и согласование открытых правил бронирования (Phase 04.7); реализация и проверочные скрипты находятся в main. См. DATABASE.md.
- Better Auth или Auth.js.
- Провайдер VPS (Phase 10); Nginx выбран, см. DECISIONS.md.
- Хранение фотографий автомобилей.
- Провайдер email-уведомлений.
- Стратегия CI/CD.
- Стратегия резервного копирования.

## 11. Project Status

- Current focus: Phase 05 — Frontend Development (planning); Phase 04 final verification remains open.
- Phase 03 — Architecture & Project Setup: COMPLETED.
- Completed: Next.js App Router application, TypeScript, Tailwind CSS, shadcn/ui (Base UI), ESLint, Prettier, Environment Variables baseline, `.env.example` and root `README.md`.
- The application runs locally; linting, TypeScript checks and Production Build have been verified.
- Phase 04.1 and 04.2 completed: local PostgreSQL 18.7, persistence verified, database design accepted, temporary exclusion boundary experiment passed. See [DATABASE.md](DATABASE.md).
- Phase 04.3 completed: Drizzle ORM and Drizzle Kit configured; TypeScript connection smoke test passed locally.
- Phase 04.4 completed: cars, bookings, four ENUM types, keys, eight CHECK constraints and three additional B-tree indexes implemented in Drizzle. SQL export and schema integration verified locally; source commit `e13791a` is in main.
- Confirmed MVP rental limit: 45 elapsed 24-hour days per booking, excluding Buffer Time; server validation on creation and rescheduling. PostgreSQL bigint totals use TypeScript bigint; JSON boundaries use decimal strings.
- Phase 04.5 completed locally: initial and custom SQL migrations applied; physical schema and basic constraint/Buffer Time checks completed in DBeaver; repeat migration and rollback checks reported complete. Migration artifacts and npm scripts committed to main (`027f1147`).
- Phase 04.6 — Seed Data & Queries completed locally (2026-12-10); implementation commit `74f10e6e` is in main. Deterministic development seed (15 cars, 30 bookings), validation, guarded transactional insertion and basic/advanced Drizzle read queries are implemented. All local checks reported successful by the user. See [DATABASE.md](DATABASE.md).
- Phase 04.7 — Transactions & Concurrency: booking transaction core and verification scripts implemented in main (source commit `458d189`, 2026-12-14); final local test results and Code Review are not yet confirmed. Detailed Booking Architecture & Code Walkthrough is deferred at the user's request.
- Next: 05.1 — Frontend Architecture & Implementation Planning. Complete outstanding Phase 04 verification before accepting Phase 06 Booking Module integration. Functional and tested local MVP comes first (Phases 05–08), then Containerization & Local Deployment (Phase 09), then VPS Deployment, CI/CD & Production (Phase 10). Nginx selected; hosting purchase deferred.
- Незавершённые организационные задачи Phase 00 and Phase 01 сохраняются в ROADMAP.md.
