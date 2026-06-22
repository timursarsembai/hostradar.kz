# API

## Правила

- JSON;
- версия `/api/v1`;
- строгая валидация;
- cursor pagination;
- ISO 8601 UTC;
- деньги: `amountMinor` + `currency`;
- публичный API read-only в MVP.

## Public

```text
GET /api/v1/providers
GET /api/v1/providers/:slug
GET /api/v1/providers/:slug/plans

GET /api/v1/catalog/domains
GET /api/v1/catalog/shared-hosting
GET /api/v1/catalog/vps

GET /api/v1/plans/:id
GET /api/v1/plans/:id/history
GET /api/v1/plans/:id/changes

GET /api/v1/compare?planIds=id1,id2,id3
```

Пример VPS query:

```text
?minRamMb=4096&minVcpu=2&storageType=nvme&maxMonthlyPriceMinor=1000000&location=almaty&sort=monthlyPriceAsc
```

## Admin

```text
GET  /api/v1/admin/sources
POST /api/v1/admin/sources/:id/run
GET  /api/v1/admin/scrape-runs
GET  /api/v1/admin/scrape-runs/:id
GET  /api/v1/admin/change-events
POST /api/v1/admin/change-events/:id/approve
POST /api/v1/admin/change-events/:id/reject
POST /api/v1/admin/plans/:id/archive
```

## Ошибка

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Некорректный параметр запроса",
    "details": {"field": "minRamMb"},
    "requestId": "..."
  }
}
```

Stack trace не возвращается в production.


## Editorial Admin API

```text
GET  /api/v1/admin/articles
POST /api/v1/admin/articles
GET  /api/v1/admin/articles/:id
PATCH /api/v1/admin/articles/:id
POST /api/v1/admin/articles/:id/build-fact-bundle
POST /api/v1/admin/articles/:id/generate
POST /api/v1/admin/articles/:id/run-fact-check
POST /api/v1/admin/articles/:id/run-ai-review
POST /api/v1/admin/articles/:id/approve
POST /api/v1/admin/articles/:id/schedule
POST /api/v1/admin/articles/:id/publish
POST /api/v1/admin/articles/:id/unpublish
GET  /api/v1/admin/articles/:id/versions
GET  /api/v1/admin/ai-generation-runs
GET  /api/v1/admin/ai-usage
```

`generate` принимает профиль генерации, но не произвольный system prompt.

Пример:

```json
{
  "templateKey": "monthly-vps-price-changes",
  "providerProfile": "cheap-default",
  "factBundleId": "uuid"
}
```

Ответы LLM валидируются до создания ArticleVersion.
