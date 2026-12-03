# 🍕 Pizza App

SPA для заказа пиццы: каталог с поиском, корзина, авторизация и оформление заказа.
Учебный проект на React 19 + TypeScript, работающий с демо-API PurpleSchool.

## Стек

| Слой | Технологии |
| --- | --- |
| UI | React 19, TypeScript 5.8 |
| Сборка | Vite 6 (`@vitejs/plugin-react-swc`) |
| Роутинг | React Router 7 (`createBrowserRouter`, lazy, loader) |
| Состояние | Redux Toolkit 2 + React Redux 9 |
| HTTP | Axios |
| Стили | SCSS / CSS Modules + `classnames` |
| Качество кода | ESLint 9 (flat config) + typescript-eslint |

## Возможности

- **Авторизация и регистрация** — форма `/auth/login`, `/auth/register`, JWT хранится в `localStorage`.
- **Защищённые маршруты** — компонент `RequireAuth` редиректит неавторизованных на `/auth/login`.
- **Меню** — список продуктов с серверным поиском по названию/составу (debounce отсутствует, запрос на каждое изменение поля).
- **Корзина** — добавление, увеличение/уменьшение количества, удаление позиции; итог с фиксированной доставкой 169 ₽.
- **Оформление заказа** — `POST /order`, после успеха корзина очищается и открывается `/success`.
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

> ⚠️ **Сейчас `npm run build` и `npm run lint` завершаются с ошибками** — см. раздел «Известные проблемы». Дев-сервер при этом работает, так как Vite не выполняет проверку типов.

## Структура проекта

```
src/
├── assets/                  # Локальные ассеты, импортируемые в компонентах
├── components/              # Переиспользуемые UI-компоненты
│   ├── Button/              # Кнопка (appearence: small | big)
│   ├── CartItem/            # Строка товара в корзине
│   ├── Headling/            # Заголовок страницы
│   ├── Input/               # Поле ввода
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
└── main.tsx                 # Точка входа: router + Provider
```

Каждый компонент лежит в своей папке: `Component.tsx`, `Component.props.ts`, `Component.module.*`.

## Маршруты

| Путь | Компонент | Доступ |
| --- | --- | --- |
| `/` | `Menu` (lazy) | Только авторизованные |
| `/cart` | `Cart` | Только авторизованные |
| `/product/:id` | `Product` | Только авторизованные |
| `/success` | `Success` (lazy) | Только авторизованные |
| `/auth/login` | `Login` | Публичный |
| `/auth/register` | `Register` | Публичный |
| `*` | `Error` | Публичный |

## Состояние (Redux)

```
RootStore
├── user   { jwt, profile, loginErrorMessage, registerErrorMessage }
└── cart   { items: Array<{ id: number, count: number }> }
```

- `user.login` / `user.register` — `createAsyncThunk`, ошибки сервера попадают в `*.errorMessage` через `rejected`.
- `user.getProfile` — запрос с `Authorization: Bearer <jwt>`.
- `cart.add` / `cart.remove` / `cart.delete` / `cart.clean` — синхронные редьюсеры.
- Персистентность: ключи `userData` и `cartData` в `localStorage`.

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

## Известные проблемы

Блокеры, из-за которых `npm run build` не проходит:

1. **`src/store/store.ts:9`** — в `reducer` передаётся объект `cartSlice` вместо `cartSlice.reducer`. Из-за этого тип `state.cart` выводится как `unknown`, что каскадом даёт ошибки `TS18046` в `Cart.tsx`, `CartItem.tsx`, `Layout.tsx`.
2. **`src/layout/Layout/Layout.tsx:59`** — в `reduce` элемент типизирован как `number`, поэтому `item.count` не существует.
3. **`src/main.tsx:19`** — `Success` экспортируется как именованный компонент, а `React.lazy` ожидает `default`.
4. **Неиспользуемые импорты** (`noUnusedLocals`): `styles` в `Error.tsx` и `Product.tsx`, `items` в `CartItem.tsx`.
5. **Стиль кода** — `npm run lint` показывает ~359 замечаний: конфиг требует табы (`indent: 'tab'`), часть файлов отформатирована пробелами. 353 из них исправляются автоматически: `npx eslint . --fix`.

### Прочее

- `src/pages/Product/Product.tsx` — заглушка, страница товара не реализована; `Product.module.scss` пустой.
- `src/pages/Error/Error.tsx` — нет верстки, `Error.module.css` пустой.
- Стили смешаны: часть модулей на `.css`, часть на `.scss`.
- Нет `.env`: адрес API захардкожен в `helpers/API.ts`.
- Нет тестов и нет CI.

## Соглашения

- Коммиты — Conventional Commits: `feat:`, `fix:`, `refactor:`, `upd:`.
- Типизация пропсов вынесена в `*.props.ts` рядом с компонентом.
- Типы API — в `src/interfaces/`, доменные типы среза — в самом срезе.
