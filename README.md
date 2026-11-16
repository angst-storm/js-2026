## Структура

```
app/
├── backend/              # mock API
│   ├── db.json           # данные пользователей
│   └── server.js         # сервер и эндпоинты
└── frontend/             # React UI
    ├── index.html        # точка входа HTML
    └── src/
        ├── api.js        # запросы к API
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

Два терминала:

```bash
make backend
make frontend
```

- UI: http://localhost:5173
- API: http://localhost:3001

Код подтверждения: `0451`

Пользователи задаются в `app/backend/db.json`.
