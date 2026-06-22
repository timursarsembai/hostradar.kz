# Стратегия тестирования

## Цели

Предотвращать ложные цены, потерю истории, смешивание регистрации и продления, неправильный месячный пересчёт, публикацию сломанного результата и нарушение API.

## Scraper unit

- parse money;
- billing period;
- units;
- unlimited/unknown;
- VAT;
- promo/regular;
- state hash;
- diff;
- anomaly rules.

## Fixture tests

Для каждого источника:

- happy path;
- акция;
- отсутствующее поле;
- изменение структуры;
- пустая страница;
- дубликат.

## Integration

- новый тариф;
- повтор без изменения;
- новая цена;
- изменение характеристик;
- pending review;
- approve/reject;
- временное исчезновение;
- архивирование.

## Web

Unit: formatters, filters, compare, SEO, stale badges.  
Integration: repositories, catalog, history, admin authorization.  
E2E: каталог VPS → фильтр 4 GB → сортировка → сравнение → история.  
Admin E2E: pending diff → approve → публичное изменение.

## Контракты

Scraper → storage имеет JSON schema, версию, compatibility policy и consumer tests.

## CI

```text
lint
format-check
typecheck
unit-tests
fixture-tests
integration-tests
build
```

Обычный CI не зависит от живых сайтов. Live smoke tests запускаются отдельно.


## ИИ-контент

Unit:

- ArticleFactBundle builder;
- процент изменения;
- извлечение чисел из текста;
- сопоставление fact IDs;
- запрещённые claims;
- provider error mapping;
- budget policy;
- JSON schema validation.

Contract:

- mock DeepSeek-compatible provider;
- mock Gemini/OpenAI provider;
- structured output compatibility;
- timeout/retry;
- usage accounting.

Integration:

- bundle → generation → validation → review → approval;
- invalid JSON;
- unsupported claim;
- превышение бюджета;
- fallback provider;
- повторная генерация;
- запрет публикации без approval.

E2E:

1. Редактор создаёт статью по изменению цен.
2. Система формирует bundle.
3. Генератор создаёт draft.
4. Фактчек находит или не находит ошибки.
5. Редактор исправляет и утверждает.
6. Статья публикуется.

Обычные тесты не вызывают платные API. Live model smoke tests запускаются вручную или по отдельному расписанию с бюджетным лимитом.
