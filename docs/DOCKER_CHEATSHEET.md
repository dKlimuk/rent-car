# Docker Cheat Sheet — Car Rental

Окружение: Windows 11 + Rancher Desktop + Moby + Docker Compose + PostgreSQL 18.7.


---

## 1. Запуск и остановка Rancher Desktop

Rancher Desktop запускает сам Docker Engine.

```powershell
# Запустить Rancher Desktop и дождаться готовности Engine
rdctl start --wait

# Проверить состояние
rdctl info

# Проверить Docker Engine
docker version

# Остановить Rancher Desktop
rdctl shutdown
```

Также Rancher Desktop можно запускать и останавливать через Windows Start Menu.

## 2. Основные команды Docker

```powershell
# Проверить версию Docker
docker version

# Проверить версию Compose
docker compose version

# Посмотреть активные Docker Context
docker context ls

# Список запущенных контейнеров
docker ps

# Все контейнеры, включая остановленные
docker ps -a

# Список скачанных образов
docker images

# Список Docker Volumes
docker volume ls

# Список сетей
docker network ls

# Использование дискового пространства
docker system df
```

## 3. Работа с Docker Compose

Команды выполняются из директории, где находится `compose.yaml`.

```powershell
# Перейти в проект
car_rental

# Проверить конфигурацию
docker compose config --quiet

# Скачать образы
docker compose pull

# Создать и запустить контейнеры в фоне
docker compose up -d

# Запустить с ожиданием готовности сервисов
docker compose up -d --wait

# Посмотреть состояние контейнеров
docker compose ps

# Посмотреть логи всех сервисов
docker compose logs

# Смотреть логи в реальном времени
docker compose logs -f

# Логи конкретного сервиса
docker compose logs -f db

# Последние 50 строк логов
docker compose logs --tail 50 db

# Перезапустить сервис
docker compose restart db

# Остановить контейнеры, сохранив их
docker compose stop

# Запустить ранее остановленные контейнеры
docker compose start

# Остановить и удалить контейнеры и сеть
docker compose down
```

Для выхода из просмотра логов нажать `Ctrl+C`. Контейнеры при этом продолжают работать.

## 4. Работа с контейнером

В нашем проекте:

- Service: `db`
- Container: `car_rental-db-1`

```powershell
# Выполнить команду внутри контейнера
docker compose exec db bash

# Открыть PostgreSQL CLI
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

# Посмотреть процессы контейнера
docker compose top db

# Посмотреть использование ресурсов
docker compose stats

# Перезапустить контейнер
docker compose restart db
```

## 5. Работа с Docker Volumes

Volumes хранят данные независимо от жизненного цикла контейнера.

```powershell
# Список Volumes
docker volume ls

# Информация о конкретном Volume
docker volume inspect car_rental_postgres_data

# Удалить конкретный Volume
docker volume rm car_rental_postgres_data
```

**ВНИМАНИЕ!** Удаление Volume приведёт к потере хранящихся в нём данных PostgreSQL.

### Важное различие

```powershell
# Безопасно: контейнеры удаляются, данные сохраняются
docker compose down

# ОПАСНО: удаляются также Volumes проекта
docker compose down -v
```

Не использовать `down -v`, если необходимо сохранить базу данных.

## 6. Работа с PostgreSQL через psql

Подключение:

```powershell
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

### Основные команды psql

```sql
-- Список баз данных
\l

-- Подключиться к базе
\c car_rental

-- Список таблиц
\dt

-- Структура таблицы
\d cars

-- Подробная информация о таблице
\d+ cars

-- Выход
\q
```

### Основные SQL-операции (CRUD)

Пример с условной таблицей `demo_items`.

```sql
-- Создать таблицу
CREATE TABLE demo_items (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL
);

-- Создать запись
INSERT INTO demo_items (title)
VALUES ('First item');

-- Получить все записи
SELECT * FROM demo_items;

-- Получить одну запись по ID
SELECT * FROM demo_items WHERE id = 1;

-- Изменить запись
UPDATE demo_items
SET title = 'Updated item'
WHERE id = 1;

-- Удалить одну запись
DELETE FROM demo_items
WHERE id = 1;

-- Удалить таблицу целиком
DROP TABLE demo_items;
```

Важно:
- `INSERT` — добавление записи.
- `SELECT` — чтение записей.
- `UPDATE` — изменение записей.
- `DELETE` — удаление записей.
- `DROP TABLE` — удаление всей таблицы.

Всегда проверяй условие `WHERE` перед выполнением `UPDATE` и `DELETE`. Без него операция затронет все записи таблицы.

## 7. Полезные команды для Car Rental

```powershell
# Обычный рабочий запуск PostgreSQL
docker compose up -d

# Проверка готовности
docker compose ps

# Подключение к PostgreSQL
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

# Посмотреть логи PostgreSQL
docker compose logs -f db

# Остановить PostgreSQL, сохранив данные
docker compose stop db

# Снова запустить PostgreSQL
docker compose start db

# Пересоздать контейнеры, сохранив данные
docker compose down
docker compose up -d
```

---

## 8. Самое важное, что нужно запомнить

| Что нужно сделать | Команда |
|---|---|
| Запустить Rancher Desktop | `rdctl start --wait` |
| Запустить PostgreSQL | `docker compose up -d` |
| Проверить контейнеры | `docker compose ps` |
| Посмотреть логи | `docker compose logs -f db` |
| Подключиться к БД | `docker compose exec db ...` |
| Остановить контейнеры | `docker compose stop` |
| Остановить и удалить контейнеры | `docker compose down` |
| Удалить контейнеры и данные | `docker compose down -v` |
| Открыть SQL-консоль | `psql` |
| Добавить запись | `INSERT` |
| Прочитать записи | `SELECT` |
| Изменить запись | `UPDATE` |
| Удалить запись | `DELETE` |

**Главное правило проекта:** `docker compose down` не удаляет Named Volume, а `docker compose down -v` удаляет. Будь особенно внимателен с этой разницей.