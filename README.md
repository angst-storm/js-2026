## Структура

```
deploy/
├── docker-compose.yml    # PostgreSQL + pgAdmin + backend + frontend
├── servers.json          # преднастройка подключения к PostgreSQL для pgAdmin
└── pgpass                # пароль для авто-подключения pgAdmin к PostgreSQL
app/
├── backend/              # Express + PostgreSQL
│   ├── Dockerfile
│   ├── config.js         # переменные окружения и значения по умолчанию
│   ├── auth.js           # выдача и проверка Access / Refresh токенов
│   ├── db.js             # подключение к PostgreSQL и создание таблиц
│   └── server.js         # сервер и эндпоинты
└── frontend/             # React UI
    ├── Dockerfile
    ├── nginx.conf        # раздача статики SPA
    ├── index.html        # точка входа HTML
    └── src/
        ├── api.js        # запросы к API + авто-обновление Access токена
        ├── App.jsx       # роутинг
        ├── main.jsx      # монтирование React
        ├── styles.css    # стили
        └── pages/
            ├── Confirm.jsx    # подтверждение кода
            ├── Dashboard.jsx  # кабинет пользователя
            ├── Login.jsx      # вход
            └── Register.jsx   # регистрация
```

## Установка

```bash
make install
```

## Запуск в Docker

```bash
make up
```

Остановить:

```bash
make down
```

## Запуск в Docker

```bash
make up
```

## Локальный запуск

1. Поднять PostgreSQL и pgAdmin:

```bash
make db
```

2. Запустить бэкенд и фронтенд в двух терминалах:

```bash
make backend
make frontend
```

## Доступ

- UI: http://localhost:5173
- API: http://localhost:3001
- PostgreSQL: `postgres://postgres:password@localhost:5432/app`
- pgAdmin: http://localhost:5050 (`admin@admin.com` / `password`)

Код подтверждения: `0451`

