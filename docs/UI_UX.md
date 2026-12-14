# Car Rental — UI/UX & Wireframing

- Version: 1.0
- Status: working baseline for review
- Scope: MVP

## 1. Approach

Low-fidelity Wireframes в ChatGPT достаточно для начала разработки. Figma, Penpot и полноценная Design System не обязательны. Tailwind CSS и shadcn/ui используются для реализации. Визуальные решения уточняются в коде.

## 2. Sitemap & Navigation

| Route | Назначение |
|---|---|
| `/` | Главная: Hero, автомобили, краткое описание процесса аренды |
| `/cars` | Каталог: фильтры по классу и периоду, карточки |
| `/cars/[slug]` | Информация об автомобиле, тариф, CTA бронирования |
| `/booking` | Выбор автомобиля, календарь, период, стоимость, контакты |
| `/booking/success` | Заявка принята, ожидает подтверждения |
| `/admin/login` | Вход администратора |
| `/admin` | Входная точка защищённой части |
| `/admin/bookings` | Список заявок |
| `/admin/bookings/[id]` | Детали, управление статусом, изменение периода |

Public Layout: Header, Page Content, Footer. Навигация: Главная, Автомобили, Бронирование. Контакты в Footer. Admin Layout: Admin Header, Page Content; без Dashboard и Sidebar. Login — минимальный отдельный интерфейс.

## 3. User Flows

Guest: главная → каталог (фильтры необязательны) → автомобиль → бронирование → выбор периода → проверка доступности и расчёт цены → контакты → отправка → pending. Возможен прямой вход на /booking. Если автомобиль недоступен, изменить период или автомобиль; введённые контакты сохраняются в текущей форме. При конфликте на отправке заявка не создаётся. Успех показывается только после успешного сохранения; прямой URL не должен имитировать успешную отправку.

Admin: вход → список (новые первыми, фильтр статуса) → детали → допустимое действие. Pending → confirmed/rejected/cancelled; confirmed → cancelled; терминальные статусы не переоткрываются. При конфликте подтверждения pending сохраняется. Изменение периода pending/confirmed до начала аренды: Dialog → новые даты → предварительная цена → серверная проверка и атомарное сохранение. Сохраняются тариф и статус; при отказе исходные данные неизменны. Правила для просроченных pending и отмены начавшейся аренды остаются открытыми согласно REQUIREMENTS.md.

## 4. Low-fidelity Wireframes

Текстовые схемы фиксируют порядок блоков, а не размеры и внешний вид.

```text
Home
[Header]
[Hero + CTA to catalog]
[Car cards] [All cars]
[How it works]
[Footer]

Catalog
[Header] [Breadcrumb] [Heading]
[Class | Pickup | Return | Apply | Reset]
[Car grid: photo, name, class, specs, daily rate, details]
[Footer]

Car Details
[Header] [Breadcrumb] [Car name]
[Photo] [Daily rate, class, key specs, Book CTA]
[Specifications] [Description]
[Footer]

Booking (desktop)
[Header] [Heading]
[Vehicle selector + selected car summary]
[Availability calendar + legend] | [Price summary]
[Selected day free intervals]   | [Name*, Phone*, Email, Comment]
[Pickup / Return date and time] | [Submit]
[Availability result]           | [Pending explanation]
[Footer]

Booking Success
[Header] [Request accepted; awaiting confirmation]
[Return to catalog] [Footer]

Admin Login
[Email] [Password] [Sign in]

Admin Bookings
[Admin Header: Bookings | Logout]
[Status filter] [Newest first]
[Table: ID, car, client, period, amount (BYN), status, details]

Admin Booking Details
[Admin Header] [Back] [ID, status, created date]
[Customer details] [Car details]
[Period, daily rate snapshot, rental days, total]
[Edit period (if allowed)] [Allowed status actions]

Edit Booking Period Dialog
[Current period and price]
[New pickup date/time] [New return date/time]
[New price and difference] [Validation/conflict feedback]
[Cancel] [Save]
```

## 5. Booking URL & calendar

Example: `/booking?vehicle=beldzhi-h50&pickup=2026-12-10T12:00&return=2026-12-12T12:00`.

- vehicle — unique slug; pickup/return — local date/time in Europe/Minsk. All optional and untrusted. Validate server-side. No contact data or price in URL.
- Calendar monthly view: available (no blocked interval in day), partially available (both blocked and free intervals), unavailable (whole day blocked). Past dates not selectable for rental. Today display rules to be finalized.
- Only confirmed blocks time. Blocked interval: `[pickupAt, returnAt + 60 minutes)`. Calendar displays union of blocked intervals clipped to local day boundaries. Free intervals are their complement within that day. A free interval does not guarantee rental availability including preparation after return.
- Selected day shows free intervals; time selector uses 30-minute increments. Calendar may inform selection without becoming the only means of entering dates.
- On car/month change fetch corresponding data; loading, failure and unknown availability must not appear as free. Public response contains no customer details.
- Exact period validation and price calculation are server authoritative. Price: ceil(duration / 24 hours) × daily rate. Buffer Time not billed. For admin edits use price snapshot.
- Candidate implementation: shadcn/ui Calendar / React DayPicker custom modifiers. Exact version/API and client/server boundary to be verified during implementation.

## 6. UI Components

| Group | Candidates |
|---|---|
| UI primitives | Button, Input, Field/Label, Textarea, Select, Calendar, Popover, Card, Badge, Dialog, AlertDialog, Table, Sheet, Skeleton, Alert, Breadcrumb, Separator, Sonner |
| Shared | Header, Footer, Container, MobileNavigation, PageHeading, EmptyState, ErrorState |
| Cars | CarCard, CarGrid, CarFilters, CarSpecifications, CarImage |
| Booking | VehicleSelector, AvailabilityCalendar, AvailabilityLegend, AvailableTimeSlots, RentalPeriodPicker, TimeSelect, AvailabilityStatus, PriceSummary, BookingForm |
| Admin | AdminHeader, LoginForm, BookingsTable, BookingFilters, BookingStatus, BookingActions, EditBookingPeriodDialog |

List is a candidate decomposition, not mandatory file structure. Add primitives as needed. Simple Select is sufficient initially for vehicle selection; searchable Combobox optional if useful. Business logic stays outside presentation components.

## 7. Responsive Design & Accessibility

Mobile First. Tailwind default breakpoints. Catalog: 1 column mobile, 2 from md, 3 from lg; filters stack on small screens. Booking: one column mobile (vehicle → calendar → period → price → contacts), two columns on wide screens. Car Details and Admin Details stack on small screens. Admin table initially scrolls horizontally; mobile cards optional. Navigation uses compact mobile menu. Calendar fits narrow screen without page overflow.

Forms have labels, keyboard access, visible focus and contextual validation errors. Calendar and booking status communicate meaning via text as well as color. Loading, empty, error, success and pending-submission states are handled; repeated submit prevented while request is in flight. Failed operations must not display success.

## 8. Visual defaults

Working preferences: light theme, Zinc/Neutral palette, blue primary, semantic success/warning/destructive colors, Inter or Geist, Lucide icons, content max-width around 1280px. Exact tokens and contrast checked during implementation. Dark Mode, Storybook and complex animation are not required for MVP.

## 9. Review & Open Questions

User explicitly proposed separate Car Details and Booking Page, query-based preselection and public calendar. Other UX decisions in this file are working proposals for review, not individually confirmed requirements. Calendar horizon, today's partially elapsed day, invalid URL behavior, exact date synchronization and whether a calendar click fills a date field are deferred until architecture/implementation. No frontend or calendar implementation has been tested. Existing business assumptions in REQUIREMENTS.md remain open. No real contact details, vehicle specifications or tariffs have been selected by this document.

## 10. Definition of Done

Sitemap, principal User Flows, screen sketches, component candidates and responsive concept documented. Next step: 05.1 — Frontend Architecture & Implementation Planning. Phase 03 is complete; Phase 04.7 implementation exists but final verification remains open. Review working UX assumptions, visual tokens and component choices during Phase 05. Phase 00 organizational tasks remain open until actually completed.
