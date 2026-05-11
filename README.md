# Cats App - Сервис для заводчиков кошек

Полнофункциональное веб-приложение для управления кошками с системой аутентификации и чатом.

## Архитектура

- **Backend**: Django + Django REST Framework + Channels (WebSocket)
- **Frontend**: Angular 13 + Angular Material
- **База данных**: SQLite (для разработки)
- **Контейнеризация**: Docker + Docker Compose

## Функциональность

### Аутентификация
- Регистрация новых пользователей
- JWT-аутентификация
- Защищенные маршруты

### Управление кошками
- CRUD операции для кошек
- Каждый пользователь видит только своих кошек
- Поля: имя, возраст, порода, длина шерсти

### Чат
- WebSocket-based messaging
- Сохранение сообщений в БД
- Real-time общение между пользователями

## Быстрый старт

### 1. Клонирование и установка зависимостей

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate

# Frontend
cd ../frontend
npm install
```

### 2. Запуск с Docker (рекомендуется)

```bash
# Из корневой директории проекта
docker-compose up --build
```

### 3. Запуск без Docker

```bash
# Backend (терминал 1)
cd backend
source venv/bin/activate
python manage.py runserver

# Frontend (терминал 2)
cd frontend
ng serve
```

## API Endpoints

### Аутентификация
- `POST /api/auth/register/` - Регистрация
- `POST /api/auth/login/` - Вход
- `POST /api/auth/refresh/` - Обновление токена

### Кошки
- `GET /api/cats/` - Список кошек пользователя
- `POST /api/cats/` - Создать кошку
- `PUT /api/cats/{id}/` - Обновить кошку
- `DELETE /api/cats/{id}/` - Удалить кошку

### Чат
- `GET /api/chat/messages/` - Все сообщения
- `POST /api/chat/messages/` - Отправить сообщение
- `GET /api/chat/messages/conversations/` - Список собеседников
- `GET /api/chat/messages/with/{user_id}/` - Сообщения с пользователем

### WebSocket
- `ws://localhost:8000/ws/chat/` - WebSocket для чата

## Развертывание

### На Heroku

1. Создайте приложение на Heroku
2. Подключите репозиторий
3. Настройте переменные окружения:
   - `DJANGO_SETTINGS_MODULE=config.settings`
   - `SECRET_KEY=your-secret-key`
   - `DEBUG=False`
4. Деплой

### На Ubuntu Server

```bash
# Установка Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Клонирование проекта
git clone <your-repo>
cd cats-project

# Запуск
docker-compose up -d --build

# Настройка Nginx (опционально)
sudo apt install nginx
# Настройте nginx.conf для проксирования на порт 8000
```

## Структура проекта

```
cats-project/
├── backend/                 # Django backend
│   ├── config/             # Django settings
│   ├── users/              # User management app
│   ├── cats/               # Cats management app
│   ├── chat/               # Chat app
│   ├── requirements.txt
│   ├── Dockerfile
│   └── docker-compose.yml
├── frontend/               # Angular frontend
│   ├── src/
│   ├── package.json
│   └── angular.json
└── README.md
```

## Тестирование

### Backend
```bash
cd backend
source venv/bin/activate
python manage.py test
```

### Frontend
```bash
cd frontend
npm test
```

## Разработка

### Добавление новых полей для кошек
1. Обновите модель `Cat` в `backend/cats/models.py`
2. Создайте миграцию: `python manage.py makemigrations`
3. Примените: `python manage.py migrate`
4. Обновите сериализатор в `backend/cats/serializers.py`
5. Обновите frontend компонент

### Добавление новых API endpoints
1. Добавьте view в соответствующий app
2. Зарегистрируйте URL
3. Обновите frontend сервис

## Безопасность

- JWT токены с истечением
- CSRF защита
- CORS настроен
- Валидация данных
- Аутентификация для всех защищенных endpoints

## Производительность

- Docker контейнеризация
- WebSocket для real-time коммуникации
- Оптимизированные запросы к БД
- Lazy loading для Angular модулей