# KZ Hosting Monitor — документация проекта

Рабочее название: **KZ Hosting Monitor**

Независимый веб-сервис для сравнения цен и характеристик услуг казахстанских хостинг-провайдеров и доменных регистраторов с сохранением истории изменений.

## Основная ценность

Пользователь может:

- сравнить регистрацию и продление доменов;
- сравнить виртуальный хостинг;
- сравнить VPS/VDS по нормализованным характеристикам;
- увидеть дату последней проверки;
- просмотреть историю цены и параметров;
- отличить обычную цену от акционной;
- понять реальную стоимость при разных периодах оплаты.

## MVP

1. Домены.
2. Виртуальный хостинг.
3. VPS/VDS.
4. Каталог провайдеров.
5. Ежедневный сбор цен.
6. История изменений.
7. Фильтрация и сравнение.
8. Административная проверка ошибок парсинга.
9. ИИ-генерация редакционных материалов с обязательной проверкой и ручным утверждением.

## Документы

- `AGENTS.md` — обязательные инструкции Codex.
- `docs/PRODUCT.md` — концепция и границы MVP.
- `docs/REQUIREMENTS.md` — требования.
- `docs/ARCHITECTURE.md` — архитектура.
- `docs/DATA_MODEL.md` — модель данных.
- `docs/SCRAPING.md` — парсеры и нормализация.
- `docs/API.md` — API.
- `docs/UI_UX.md` — интерфейс.
- `docs/SECURITY_LEGAL.md` — безопасность и ограничения.
- `docs/TESTING.md` — тестирование.
- `docs/ROADMAP.md` — порядок разработки.
- `docs/PROVIDERS.md` — источники.
- `docs/DECISIONS.md` — архитектурные решения.
- `docs/AI_CONTENT.md` — ИИ-генерация, фактчек, редакционный workflow и контроль стоимости.
- `CODEX_START_PROMPT.md` — первый промпт.

## Стек

- pnpm workspaces;
- Next.js + TypeScript;
- Python 3.12+ для парсеров;
- PostgreSQL;
- Prisma;
- cron/systemd timer;
- Docker Compose;
- Vitest, Playwright E2E, pytest;
- ESLint, Prettier, Ruff, mypy;
- GitHub Actions.
- Абстракция LLM-провайдеров: DeepSeek/Gemini/OpenAI через конфигурацию.

## Принцип разработки

Сначала реализуется вертикальная цепочка для одного провайдера:

`источник → парсер → нормализация → БД → история → API → публичная страница`.

Только после этого добавляются остальные провайдеры и категории.

## Локальный запуск (Этап 0)

1. Установите зависимости:
   ```bash
   pnpm install
   cd apps/scraper && python -m venv .venv && .venv\Scripts\pip install -r requirements.txt
   ```

2. Настройте `.env`:
   ```bash
   cp .env.example .env
   cp .env.example apps/web/.env
   ```

3. Запустите базу данных и примените схему:
   ```bash
   docker compose up -d
   cd apps/web && npx prisma db push
   ```

4. Проверьте работоспособность (health checks):
   - Scraper (Python): `cd apps/scraper && .venv\Scripts\python src\health.py`
   - Web (Next.js): `pnpm run dev` и откройте `http://localhost:3000/api/health`

5. Запуск проверок (линтеры, тесты, типы):
   ```bash
   pnpm run lint
   pnpm run typecheck
   pnpm run test
   ```
