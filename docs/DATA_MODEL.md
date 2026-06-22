# Модель данных

## Provider

`id, slug, name, legal_name, website_url, logo_url, status, country_code, created_at, updated_at`

## Source

`id, provider_id, category, url, fetch_mode, schedule, enabled, adapter_key, adapter_version, last_run_at, last_success_at, last_error_at`

## Plan

`id, provider_id, category, stable_key, source_name, display_name, source_url, status, first_seen_at, last_seen_at, last_checked_at, archived_at`

Уникальность: `(provider_id, category, stable_key)`.

## PlanSnapshot

`id, plan_id, scrape_run_id, state_hash, normalized_data jsonb, raw_data jsonb, valid_from, valid_to, review_status, created_at`

## Price

`id, snapshot_id, price_type, amount_minor bigint, currency, billing_period, minimum_term_months, vat_status, promotion_starts_at, promotion_ends_at, source_text`

## ScrapeRun

`id, source_id, status, started_at, finished_at, http_status, items_extracted, items_valid, items_changed, items_pending_review, error_code, error_message, metadata`

## ChangeEvent

`id, plan_id, previous_snapshot_id, candidate_snapshot_id, change_type, diff jsonb, risk_score, status, reviewed_by, reviewed_at, review_note, created_at`

## Категорийные поля

### Domain
`tld, operation, minimum_years, maximum_years, idn_supported, residency_requirement`

### Shared hosting
`websites_limit, storage_mb, storage_type, databases_limit, mailboxes_limit, traffic_limit_gb, cpu_limit, ram_limit_mb, backup_included, backup_retention_days, control_panel, free_ssl`

### VPS
`vcpu_count, cpu_model, ram_mb, storage_mb, storage_type, traffic_limit_gb, port_speed_mbps, ipv4_count, ipv6_supported, virtualization, location_city, managed, backup_included, os_license`

`null` означает «не указано», а не «безлимит».

## Деньги

- KZT хранится в тиынах;
- `5 000 ₸` = `500000`;
- не использовать floating point;
- исходная валюта всегда сохраняется;
- пересчёт валюты требует источника и даты курса.

## Идентификация тарифа

Приоритет:

1. официальный ID;
2. стабильный URL/slug;
3. нормализованное имя + категория;
4. ручное сопоставление.

Позиция карточки на странице не является ID.


## Редакционные сущности

### Article

`id, slug, type, status, title, lead, body_json, body_markdown, meta_title, meta_description, data_as_of, author_id, approved_by, approved_at, published_at, created_at, updated_at`

### ArticleFactBundle

`id, article_id, schema_version, parameters jsonb, facts jsonb, source_snapshot_ids uuid[], content_hash, created_at`

Bundle неизменяем. При изменении фактов создаётся новая версия.

### ArticleVersion

`id, article_id, version_number, origin, structured_content jsonb, markdown, created_by, created_at`

`origin`: `human`, `llm_generation`, `llm_revision`.

### AiGenerationRun

`id, article_id, fact_bundle_id, purpose, provider, model, prompt_version, status, input_tokens, output_tokens, cached_tokens, estimated_cost_minor, cost_currency, latency_ms, request_id, error_code, created_at, finished_at`

`purpose`: `outline`, `draft`, `rewrite`, `review`, `metadata`.

### ArticleReview

`id, article_id, article_version_id, reviewer_type, verdict, issues jsonb, reviewer_user_id, ai_generation_run_id, created_at`

### EditorialTemplate

`id, key, name, article_type, prompt_version, system_instructions, output_schema_version, enabled, created_at, updated_at`

Системные инструкции не редактируются без версионирования.

### Publication

`id, article_id, status, scheduled_at, published_at, unpublished_at, canonical_url, created_at`

## Инварианты

- Published Article всегда имеет approved version.
- AI run не меняет published Article напрямую.
- Fact bundle ссылается только на подтверждённые снимки.
- Цена и token usage сохраняются отдельно от текста.
- Удаление провайдера модели не удаляет историю генераций.
