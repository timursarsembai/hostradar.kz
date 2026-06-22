import json
from datetime import datetime, timezone
from typing import List, Optional
from src.contracts.extraction import ExtractionResult, RawPlan, RawPrice
from src.core.http_client import fetch_url
import requests

class PsKzVpsAdapter:
    PROVIDER_KEY = "ps-kz"
    SOURCE_KEY = "ps-kz-vps"
    ADAPTER_VERSION = "2.0"
    URL = "https://console.ps.kz/cart/graphql?opname=GetGroupTariffs"
    DISPLAY_URL = "https://ps.kz/hosting/vps"

    def fetch_and_parse(self, html_content: Optional[str] = None) -> ExtractionResult:
        fetched_at = datetime.now(timezone.utc)
        
        # We don't use html_content for GraphQL parsing, 
        # but if passed (e.g. from fixture), we expect it to be JSON
        if html_content is None:
            payload = {
                "operationName": "GetGroupTariffs",
                "variables": {"groupKey": "vps"},
                "query": "query GetGroupTariffs($groupKey: String!) { cart { tariffs { getGroupTariffs(groupKey: $groupKey) { tariffs { _id name { defaultMessage } priceInfo { name { defaultMessage } value { defaultMessage } } tariffPrices { period price type } } } } } }"
            }
            headers = {"content-type": "application/json", "user-agent": "Mozilla/5.0"}
            response = requests.post(self.URL, json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()
        else:
            data = json.loads(html_content)
            
        plans: List[RawPlan] = []
        
        try:
            tariffs = data["data"]["cart"]["tariffs"]["getGroupTariffs"]["tariffs"]
        except KeyError:
            tariffs = []

        for tariff in tariffs:
            name = tariff.get("name", {}).get("defaultMessage", "")
            if not name:
                continue
                
            # e.g., 'Тарифный план "Basic-1"' -> 'Basic-1'
            title = name.replace('Тарифный план', '').replace('"', '').strip()
            if not title:
                title = name
                
            stable_id = title.lower().replace(" ", "-")
            
            features = {}
            for info in tariff.get("priceInfo", []):
                feature_name = info.get("name", {}).get("defaultMessage", "").lower()
                feature_val = info.get("value", {}).get("defaultMessage", "")
                
                if "оперативная память" in feature_name or "ram" in feature_name:
                    features["ram"] = feature_val
                elif "процессор" in feature_name or "cpu" in feature_name:
                    features["vcpu"] = feature_val
                elif "место на диске" in feature_name or "disk" in feature_name:
                    features["storage"] = feature_val
            
            raw_prices = []
            for tprice in tariff.get("tariffPrices", []):
                if tprice.get("type") == "MAIN" and tprice.get("period") == 1:
                    price_val = tprice.get("price", 0)
                    if price_val > 0:
                        raw_prices.append(RawPrice(
                            amount=str(price_val),
                            currency="KZT",
                            billing_period="month",
                            source_text=str(price_val)
                        ))
            
            plans.append(RawPlan(
                source_id=stable_id,
                name=title,
                url=self.DISPLAY_URL,
                prices=raw_prices,
                features=features
            ))

        return ExtractionResult(
            provider_key=self.PROVIDER_KEY,
            source_key=self.SOURCE_KEY,
            fetched_at=fetched_at,
            adapter_version=self.ADAPTER_VERSION,
            plans=plans
        )
