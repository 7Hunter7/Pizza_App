# 🍕 Pizza App

SPA для заказа пиццы: каталог с поиском, корзина, авторизация и оформление заказа.
Учебный проект на React 19 + TypeScript, работающий с демо-API PurpleSchool.

## Стек

| Слой | Технологии |
| --- | --- |
| UI | React 19, TypeScript 5.8 |
| Сборка | Vite 6 (`@vitejs/plugin-react-swc`) |
| Роутинг | React Router 7 (`createBrowserRouter`, `lazy`, `loader`) |
| Состояние | Redux Toolkit 2 + React Redux 9 |
| HTTP | Axios |
| Стили | SCSS / CSS Modules + `classnames` |
| Качество кода | ESLint 9 (flat config) + typescript-eslint |

## Возможности

- **Авторизация и регистрация** — формы `/auth/login` и `/auth/register`, JWT хранится в `localStorage`. Текст ошибки приходит с сервера (`rejectWithValue`) и показывается прямо в форме.
- **Защищённые маршруты** — компонент `RequireAuth` редиректит неавторизованных на `/auth/login`.
- **Меню** — каталог с серверным поиском по названию и составу. Запрос отправляется с задержкой 500 мс (`debounce`), устаревшие ответы отменяются через `AbortController`, поэтому быстрый ввод не перезаписывает актуальный список.
- **Корзина** — добавление, увеличение/уменьшение количества, удаление позиции; итоговая сумма с фиксированной доставкой 169 ₽.
- **Оформление заказа** — `POST /order`. При отказе сервера показывается причина, кнопка блокируется на время отправки (защита от повторного заказа). После успеха корзина очищается и открывается `/success`.
- **Профиль пользователя** — загружается при входе в `Layout`, отображается в сайдбаре.
- **Персистентность** — корзина и JWT сохраняются в `localStorage` через `store.subscribe`.

## Быстрый старт

Требуется Node.js 18+ (рекомендуется LTS).

```bash
npm install
npm run dev
```

Приложение будет доступно по адресу, который выведет Vite (обычно `http://localhost:5173`).

## Скрипты

| Команда | Описание |
| --- | --- |
| `npm run dev` | Dev-сервер с HMR |
| `npm run build` | Проверка типов (`tsc -b`) + production-сборка в `dist/` |
| `npm run preview` | Локальный просмотр собранного бандла |
| `npm run lint` | Проверка ESLint по всему проекту |

Сейчас `build` и `lint` проходят без ошибок и предупреждений.

## Структура проекта

```
src/
├── assets/                  # Локальные ассеты, импортируемые в компонентах
├── components/              # Переиспользуемые UI-компоненты
│   ├── Button/              # Кнопка (appearence: small | big)
│   ├── CartItem/            # Строка товара в корзине
│   ├── Headling/            # Заголовок страницы
│   ├── Input/               # Поле ввода (forwardRef)
│   ├── ProductCard/         # Карточка товара в каталоге
│   └── Search/              # Поле поиска
├── helpers/
│   ├── API.ts               # Базовый URL API (PREFIX)
│   └── RequireAuth.tsx      # Guard для приватных маршрутов
├── interfaces/              # Типы API: auth, user, product
├── layout/
│   ├── Auth/                # Лейаут страниц логина/регистрации
│   └── Layout/              # Основной лейаут: сайдбар + контент
├── pages/
│   ├── Cart/                # /cart
│   ├── Error/               # 404
│   ├── Login/               # /auth/login
│   ├── Menu/                # / — каталог + MenuList
│   ├── Product/             # /product/:id (пока заглушка)
│   ├── Register/            # /auth/register
│   └── Success/             # /success
├── store/
│   ├── cart.slice.ts        # Позиции корзины { id, count }
│   ├── user.slice.ts        # JWT, профиль, ошибки auth
│   ├── storage.ts           # Обёртки над localStorage
│   ├── store.ts             # configureStore + типы RootStore / AppDispath
│   └── hooks.ts             # Типизированный useAppSelector
├── index.css                # CSS-переменные и базовые стили
└── main.tsx                 # Точка входа: router + Provider
```

Компоненты лежат в своей папке: `Component.tsx`, `Component.props.ts`, `Component.module.*`.
Статика (`avatar.png`, `pizza.jpg`, `vite.svg`) лежит в `public/` и подключается по абсолютным путям.

## Маршруты

| Путь | Компонент | Доступ |
| --- | --- | --- |
| `/` | `Menu` (lazy) | Только авторизованные |
| `/cart` | `Cart` | Только авторизованные |
| `/product/:id` | `Product` (loader) | Только авторизованные |
| `/success` | `Success` (lazy) | Только авторизованные |
| `/auth/login` | `Login` | Публичный |
| `/auth/register` | `Register` | Публичный |
| `*` | `Error` | Публичный |

Приватные маршруты вложены в `Layout` под `RequireAuth`; страницы `/auth/*` — в `AuthLayout`.

## Состояние (Redux)

```
RootStore
├── user   { jwt, profile, loginErrorMessage, registerErrorMessage }
└── cart   { items: Array<{ id: number, count: number }> }
```

- `user.login` / `user.register` — `createAsyncThunk` с `rejectWithValue`: сообщение сервера попадает в `action.payload`, а затем в `*.errorMessage`.
- `user.getProfile` — запрос с заголовком `Authorization: Bearer <jwt>`.
- `cart.add` / `cart.remove` / `cart.delete` / `cart.clean` — синхронные редьюсеры.
- Персистентность: ключи `userData` и `cartData` в `localStorage`, запись в `store.subscribe`.

## API

Базовый адрес задан в `src/helpers/API.ts`:

```
https://purpleschool.ru/pizza-api-demo
```

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| `POST` | `/auth/login` | Вход, возвращает `access_token` |
| `POST` | `/auth/register` | Регистрация, возвращает `access_token` |
| `GET` | `/user/profile` | Профиль (требует Bearer) |
| `GET` | `/products?name=` | Список продуктов, фильтр по названию |
| `GET` | `/products/:id` | Один продукт |
| `POST` | `/order` | Оформление заказа (требует Bearer) |

## Известные ограничения

Функциональные пробелы:

- `src/pages/Product/Product.tsx` — заглушка: выводит только название, вёрстки и стилей нет (`Product.module.scss` пустой). Загрузка страницы искусственно замедлена на 2 с.
- `src/pages/Error/Error.tsx` — нет вёрстки, `Error.module.css` пустой.
- `/auth` не имеет `index`-маршрута: переход на `/auth` отрисует пустой лейаут без формы.
- `getProfile` не обрабатывает ошибку: если JWT протух, сайдбар просто останется без имени и email, разлогина не произойдёт.

Технический долг:

- **Загрузка корзины — N+1 запросов.** `Cart.tsx:63` запрашивает каждый товар отдельно через `GET /products/:id` в `Promise.all`, и заново при каждом изменении количества. Логичнее получать позиции одним запросом или кэшировать уже загруженные продукты.
- **`Register.tsx:39–41`** — `console.log` с именем, email и паролем. Пароль в логах — утечка.
- **`Login.tsx:54`** — у поля пароля нет `type='password'`, символы видны на экране (в `Register.tsx` атрибут указан).
- **`src/store/hooks.ts`** — `useAppSelector` экспортируется, но не используется: во всех компонентах `useSelector` с ручной типизацией `(s: RootStore)`.
- **`store.subscribe`** пишет в `localStorage` на каждый dispatch, включая действия, не меняющие корзину и JWT.
- **`index.html`** — `lang="en"` при русскоязычном интерфейсе, иконка осталась от шаблона (`vite.svg`).
- **Нет `.env`** — адрес API захардкожен в `helpers/API.ts`.
- **Стили смешаны**: часть модулей на `.css`, часть на `.scss`.
- **`.vscode/settings.json`** содержит `"editor.insertSpaces": true`, что конфликтует с правилом ESLint `indent: ['error', 'tab']`: при `formatOnSave` файл будет переформатироваться обратно в пробелы.
- Нет тестов и нет CI.

## Соглашения

- Коммиты — Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `style:`.
- Заголовок коммита описывает изменение; тело не пишется.
- Типизация пропсов вынесена в `*.props.ts` рядом с компонентом.
- Типы API — в `src/interfaces/`, доменные типы среза — в самом срезе.
- Отступы — табы, кавычки — одинарные, точка с запятой обязательна, висячих запятых нет.
