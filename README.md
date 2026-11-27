## Структура

```
docker-compose.yml        # PostgreSQL
app/
├── backend/              # Express + PostgreSQL + JWT (Access + Refresh)
│   ├── auth.js           # выдача и проверка Access / Refresh токенов
│   ├── db.js             # подключение к PostgreSQL и создание таблиц
│   └── server.js         # сервер и эндпоинты
└── frontend/             # React UI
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

## Запуск

1. Поднять PostgreSQL:

```bash
make db
```

2. Запустить бэкенд и фронтенд в двух терминалах:

```bash
make backend
make frontend
```

- UI: http://localhost:5173
- API: http://localhost:3001
- PostgreSQL: `postgres://postgres:password@localhost:5432/app`

Код подтверждения: `0451`

