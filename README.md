# Zodiak Horror — интерактивный хорror-сайт

Веб-приложение на **Next.js 14** + **Express** с элементами реального дела серийного убийцы «Зодиак».

## Структура проекта

```
zodiak/
├── app/                  # Next.js App Router (страницы + API routes)
├── components/           # React-компоненты
├── hooks/                # Кастомные хуки (камера, микрофон, геолокация)
├── lib/                  # Утилиты, константы, API-клиент
├── public/audio/         # Аудиофайлы (см. README в папке)
├── server/               # Express + Socket.io backend
└── types/                # TypeScript типы
```

## Быстрый старт

### 1. Установка зависимостей

```bash
# Frontend (Next.js)
npm install

# Backend (Express)
cd server && npm install && cd ..
```

### 2. Настройка окружения

```bash
cp .env.local.example .env.local
```

### 3. Аудиофайлы

Положите MP3-файлы в `public/audio/` (см. `public/audio/README.md`):
- `scream.mp3` — звук для «ОБЕРНИСЬ»
- `911-call.mp3` — звонок 911
- `zodiac-voice.mp3` — голос Зодиака

### 4. Запуск

```bash
# Оба сервера одновременно
npm run dev:all

# Или по отдельности:
npm run dev          # Next.js → http://localhost:3000
npm run dev:server   # Express → http://localhost:3001
```

## Функциональность

### Frontend (Next.js)

| Маршрут | Описание |
|---------|----------|
| `/` | Главная — статья Википедии 2005 с хорror-эффектами |
| `/game` | Игровой режим — шифры, голос, погоня |
| `POST /api/user-data` | Сохранение данных пользователя |
| `POST /api/zodiac-cipher` | Расшифровка шифра |
| `POST /api/audio-process` | Анализ голоса |

### Backend (Express)

| Маршрут | Описание |
|---------|----------|
| `POST /api/session` | Создание сессии |
| `POST /api/zodiac/decrypt` | Расшифровка шифра Z408 |
| `POST /api/zodiac/check-voice` | Анализ голоса |
| `GET /api/zodiac/location` | Ближайшая точка преступления |
| WebSocket `chase:*` | Режим погони в реальном времени |

## Хорror-эффекты

- Модальное окно запроса разрешений (камера, микрофон, геолокация)
- Ползучий текст — постепенная смена цвета на красный
- Скрытые символы шифра (видны при выделении)
- «ОБЕРНИСЬ» через 60 секунд + звук + вспышка камеры
- BSOD Windows 98 перед переходом в игру
- Предупреждение «Ты подсматриваешь» при смене вкладки
- Глитчи при быстром скролле
- Пасхалка: письмо Зодиака по клику на логотип

## Технологии

- **Next.js 14** (App Router) + TypeScript + Tailwind CSS
- **Framer Motion** — анимации
- **WebRTC** — камера и микрофон
- **Express** + **Socket.io** + **lowdb** — backend
- **Helmet** + **CORS** — безопасность

## Лицензия

Проект создан в образовательных целях. Все факты основаны на открытых источниках.
