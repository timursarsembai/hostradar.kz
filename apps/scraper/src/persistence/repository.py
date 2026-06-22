import psycopg2
from psycopg2.extras import Json
import os
import json
import hashlib
from typing import List, Optional
from src.contracts.extraction import ExtractionResult, RawPlan
from src.normalization.vps import normalize_vps_features
from src.normalization.money import parse_money

class ScraperRepository:
    def __init__(self, db_url: str = None):
        if db_url is None:
            db_url = os.environ.get("DATABASE_URL")
        if db_url and "?" in db_url:
            db_url = db_url.split("?")[0]
            
        self.conn = psycopg2.connect(db_url)
        self.conn.autocommit = False

    def close(self):
        self.conn.close()

    def save_extraction_result(self, result: ExtractionResult):
        cursor = self.conn.cursor()
        try:
            # 1. Upsert Provider
            cursor.execute("""
                INSERT INTO providers (id, slug, name, updated_at)
                VALUES (gen_random_uuid(), %s, %s, now())
                ON CONFLICT (slug) DO UPDATE SET updated_at = now()
                RETURNING id;
            """, (result.provider_key, result.provider_key))
            provider_id = cursor.fetchone()[0]

            # 2. Upsert Source
            cursor.execute("""
                SELECT id FROM sources WHERE provider_id = %s AND adapter_key = %s;
            """, (provider_id, result.source_key))
            row = cursor.fetchone()
            if row:
                source_id = row[0]
                cursor.execute("UPDATE sources SET last_run_at = %s, adapter_version = %s WHERE id = %s",
                               (result.fetched_at, result.adapter_version, source_id))
            else:
                cursor.execute("""
                    INSERT INTO sources (id, provider_id, category, adapter_key, adapter_version, last_run_at)
                    VALUES (gen_random_uuid(), %s, %s, %s, %s, %s)
                    RETURNING id;
                """, (provider_id, "vps", result.source_key, result.adapter_version, result.fetched_at))
                source_id = cursor.fetchone()[0]
                
            # 3. Insert ScrapeRun
            cursor.execute("""
                INSERT INTO scrape_runs (id, source_id, status, started_at)
                VALUES (gen_random_uuid(), %s, %s, %s)
                RETURNING id;
            """, (source_id, "success", result.fetched_at))
            scrape_run_id = cursor.fetchone()[0]

            # 4. Process Plans
            for plan in result.plans:
                self._process_plan(cursor, provider_id, scrape_run_id, plan)

            self.conn.commit()
        except Exception as e:
            self.conn.rollback()
            raise e
        finally:
            cursor.close()

    def _process_plan(self, cursor, provider_id: str, scrape_run_id: str, plan: RawPlan):
        # 1. Upsert Plan
        cursor.execute("""
            INSERT INTO plans (id, provider_id, category, stable_key, source_name, source_url, last_seen_at, last_checked_at)
            VALUES (gen_random_uuid(), %s, %s, %s, %s, %s, now(), now())
            ON CONFLICT (provider_id, category, stable_key) DO UPDATE 
            SET source_name = EXCLUDED.source_name, source_url = EXCLUDED.source_url, last_seen_at = now(), last_checked_at = now()
            RETURNING id;
        """, (provider_id, plan.category, plan.source_id, plan.name, plan.url))
        plan_id = cursor.fetchone()[0]
        
        # 2. Normalize features
        normalized_features = normalize_vps_features(plan.features)
        
        # 3. Calculate hash for change detection
        # Simple hash of normalized features + prices
        prices_data = [p.model_dump() for p in plan.prices]
        hash_input = json.dumps({"features": normalized_features, "prices": prices_data}, sort_keys=True)
        state_hash = hashlib.sha256(hash_input.encode('utf-8')).hexdigest()
        
        # Check latest snapshot
        cursor.execute("""
            SELECT id, state_hash FROM plan_snapshots 
            WHERE plan_id = %s 
            ORDER BY created_at DESC LIMIT 1;
        """, (plan_id,))
        latest_snapshot = cursor.fetchone()
        
        if latest_snapshot and latest_snapshot[1] == state_hash:
            # No changes
            return
            
        # 4. Insert new Snapshot
        raw_data = plan.model_dump()
        cursor.execute("""
            INSERT INTO plan_snapshots (id, plan_id, scrape_run_id, state_hash, normalized_data, raw_data)
            VALUES (gen_random_uuid(), %s, %s, %s, %s, %s)
            RETURNING id;
        """, (plan_id, scrape_run_id, state_hash, Json(normalized_features), Json(raw_data)))
        snapshot_id = cursor.fetchone()[0]
        
        # 5. Insert prices
        for price in plan.prices:
            amount_minor = parse_money(price.amount)
            if amount_minor is not None:
                cursor.execute("""
                    INSERT INTO prices (id, snapshot_id, price_type, amount_minor, currency, billing_period, source_text)
                    VALUES (gen_random_uuid(), %s, %s, %s, %s, %s, %s);
                """, (
                    snapshot_id, 
                    "promo" if price.promo else "regular",
                    amount_minor,
                    price.currency,
                    price.billing_period,
                    price.source_text
                ))
