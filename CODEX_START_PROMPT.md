# Первый промпт для Codex

Прочитай `AGENTS.md`, `README.md` и все файлы `docs/`.

Выполни только **Этап 0: Инициализация** из `docs/ROADMAP.md`.

1. Создай pnpm monorepo.
2. Создай `apps/web` на актуальном стабильном Next.js, TypeScript strict и App Router.
3. Создай `apps/scraper` на Python 3.12+.
4. Добавь PostgreSQL через Docker Compose.
5. Добавь Prisma и минимальное подключение/health check; предметную схему пока не реализуй.
6. Настрой ESLint, Prettier, Ruff, mypy, pytest и Vitest.
7. Добавь `.env.example` без секретов.
8. Добавь health checks web, scraper и database.
9. Добавь GitHub Actions: lint, typecheck, tests, build.
10. Добавь корневые команды install, dev, lint, format, typecheck, test, build.
11. Добавь минимальный Makefile или понятные scripts без дублирования.
12. Обнови README локальным запуском.
13. Не реализуй каталог, auth, провайдерские парсеры, admin и ИИ-генерацию статей.
14. Не добавляй Redis, Kubernetes, Kafka и Terraform.
15. Не смешивай scraper с Next.js process.

Перед кодом кратко покажи план, структуру и выбранные версии.

После реализации запусти проверки, исправь ошибки и покажи:
- итоговую структуру;
- команды запуска;
- изменённые файлы;
- известные ограничения.

Прочитай также `docs/AI_CONTENT.md`, но на Этапе 0 не устанавливай SDK LLM-провайдеров и не реализуй editorial-модуль.

Не переходи к Этапу 1 без отдельного задания.
