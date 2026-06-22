# Сбор, парсинг и нормализация

## Принципы

- Собирать только публичные сведения.
- Не обходить авторизацию, CAPTCHA и ограничения.
- Использовать прозрачный User-Agent.
- Хранить URL и дату получения.
- Парсить факты, а не копировать маркетинговые тексты.

User-Agent:

```text
KZHostingMonitorBot/1.0 (+https://PROJECT_DOMAIN/bot; contact@PROJECT_DOMAIN)
```

## Частота

- один запуск источника в сутки;
- последовательные запросы к одному домену;
- пауза 2–5 секунд плюс jitter;
- максимум 2 повтора;
- exponential backoff;
- повтор ошибок через несколько часов.

## Приоритет получения

1. официальный публичный JSON/API;
2. статический HTML;
3. HTML с минимальным JavaScript;
4. Playwright.

## Extraction contract

Парсер возвращает provider key, source key, fetched at, adapter version, external ID, название, URL, category, raw prices и raw features. Он не пишет напрямую в БД и не принимает решение о публикации.

## Нормализация цены

Поддерживать:

- пробелы и неразрывные пробелы;
- `₸`, `KZT`, `тенге`, `тг`;
- цену за день, месяц, год;
- оплату за N месяцев;
- старую и новую цену;
- значение «от»;
- цену без НДС;
- setup fee;
- promo и regular.

Неоднозначное значение сохраняется как raw и не публикуется как точная цена.

## Единицы

- RAM: MB;
- storage: MB;
- traffic: GB;
- port: Mbps;
- CPU: integer;
- billing term: months;
- money: minor units.

Различать SSD/NVMe/HDD, unlimited и unknown.

## Fixture-тесты

Для каждого адаптера:

```text
providers/<provider>/fixtures/
  domains.html
  shared_hosting.html
  vps.html
  expected.json
```

Тест читает fixture, запускает extraction, сравнивает expected и не обращается в сеть.

## Сигналы поломки

- 0 результатов;
- резкое падение числа карточек;
- неизвестная валюта;
- отсутствующее имя;
- дубликаты;
- невозможная RAM/цена;
- HTTP 403/429;
- CAPTCHA;
- неожиданный content type;
- изменившийся JSON.

## Исходные снимки

Постоянно хранить полную страницу не требуется. Сохранять hash, технические метаданные, диагностический фрагмент ошибки и временную копию спорного ответа с ограниченным retention.

## Добавление провайдера

1. Provider/source seed.
2. Проверка публичности и условий.
3. Выбор fetch mode.
4. Fixture.
5. Adapter.
6. Extraction tests.
7. Normalization tests.
8. Dry run.
9. Проверка diff.
10. Включение расписания.
