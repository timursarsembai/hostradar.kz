# Архитектура

## Схема

```text
Сайты провайдеров
      ↓
Python adapters
      ↓
Extraction contract
      ↓
Validation + normalization
      ↓
Change detection + review rules
      ↓
PostgreSQL
      ↓
Next.js public app + admin
```

## Монорепозиторий

```text
apps/web
apps/scraper
packages/contracts
packages/config
infra
docs
```

## Web-модули

- providers;
- catalog;
- domains;
- shared-hosting;
- vps;
- pricing;
- history;
- comparisons;
- sources;
- scrape-runs;
- admin.

Бизнес-логика не должна находиться в UI или route handlers.

## Scraper-модули

```text
core/http
core/browser
core/scheduling
core/logging
contracts
extraction
normalization
change_detection
persistence
providers/<provider>
cli
```

## Поток

1. Планировщик создаёт запуск.
2. Worker блокирует задание.
3. HTTP-клиент получает источник.
4. Адаптер извлекает сырые данные.
5. Валидатор проверяет контракт.
6. Нормализатор приводит цены и единицы.
7. Resolver сопоставляет тариф.
8. Change detector вычисляет diff.
9. Review policy решает: publish или pending.
10. Запись выполняется транзакционно.
11. Run получает статус и метрики.

## Границы

Парсер отвечает за селекторы и raw values.  
Нормализатор — за деньги, единицы и enum.  
Change detector — за diff и значимость.  
Review policy — за аномалии и ручную проверку.

## Состояния

Scrape run:

- queued;
- running;
- succeeded;
- partial;
- failed;
- cancelled.

Change event:

- detected;
- pending_review;
- approved;
- rejected;
- superseded.

## Масштабирование

MVP: один web, один worker, PostgreSQL, cron, reverse proxy.  
Redis и дополнительные workers добавляются только после измерений.  
Микросервисы не требуются.


## ИИ-редакционный контур

```text
Confirmed snapshots / change events
        ↓
ArticleFactBundle builder
        ↓
LLM provider adapter (generator)
        ↓
JSON schema validation
        ↓
Deterministic fact checker
        ↓
LLM provider adapter (reviewer)
        ↓
Editorial workflow
        ↓
Manual approval
        ↓
Publication
```

Модули:

```text
apps/web/src/modules/
├── editorial/
│   ├── articles/
│   ├── templates/
│   ├── workflows/
│   └── publishing/
└── ai-content/
    ├── providers/
    ├── prompts/
    ├── fact-bundles/
    ├── generation/
    ├── validation/
    ├── review/
    └── usage/
```

`editorial` владеет статьями и статусами. `ai-content` предоставляет генерацию и проверку, но не публикует материал самостоятельно.

Интерфейс LLM-провайдера реализуется адаптерами. Доменный слой не импортирует SDK DeepSeek, Google или OpenAI напрямую.
