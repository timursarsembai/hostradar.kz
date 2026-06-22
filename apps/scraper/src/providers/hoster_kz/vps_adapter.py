import re
from typing import List, Optional
from datetime import datetime, timezone
from bs4 import BeautifulSoup

from src.contracts.extraction import ExtractionResult, RawPlan, RawPrice
from src.core.http_client import fetch_url

class HosterKzVpsAdapter:
    PROVIDER_KEY = "hoster-kz"
    SOURCE_KEY = "hoster-kz-vps"
    ADAPTER_VERSION = "1.0"
    URL = "https://hoster.kz/cloud/vps/"

    def fetch_and_parse(self, html_content: Optional[str] = None) -> ExtractionResult:
        fetched_at = datetime.now(timezone.utc)
        
        if html_content is None:
            response = fetch_url(self.URL)
            html_content = response.text
            
        soup = BeautifulSoup(html_content, "html.parser")
        plans: List[RawPlan] = []
        
        # Hoster.kz keeps plans inside .tarifs-wrap or forms
        forms = soup.find_all("form", action="/cloud/vps/order/")
        
        for form in forms:
            # We only want the forms inside the ready-made pricing cards (parent has class 'btn')
            parent_classes = form.parent.get("class", []) if form.parent else []
            if "btn" not in parent_classes:
                continue
                
            type_input = form.find("input", {"name": "type"})
            if not type_input:
                continue
                
            type_val = type_input.get("value", "")
            if not type_val.startswith("cloud-"):
                continue
                
            # e.g. cloud-1vcpu-1gb-25gb
            # Let's extract specs from the value
            parts = type_val.split("-")
            
            features = {}
            for part in parts:
                if part.endswith("vcpu"):
                    features["vcpu"] = part.replace("vcpu", "")
                elif part.endswith("gb") and "v" not in part:
                    # heuristic: first gb is RAM, second is Storage
                    val = part.replace("gb", "")
                    if "ram" not in features:
                        features["ram"] = f"{val} GB"
                    else:
                        features["storage"] = f"{val} GB"
                        features["storage_type"] = "nvme" # Hoster uses nvme for cloud
                        
            # Now find the price block. The form is usually inside the same tarif card.
            card = form.find_parent("div", class_="swiper-slide")
            if not card:
                card = form.find_parent("div", class_=lambda c: c and "tarif" in c)
            
            raw_prices = []
            if card:
                price_div = card.find("div", class_="js--hosting_price_period_1")
                if price_div:
                    val_div = price_div.find("div", class_="price__value")
                    if val_div:
                        price_text = val_div.text.replace(" ", "").strip()
                        if price_text.isdigit():
                            raw_prices.append(RawPrice(
                                amount=price_text,
                                currency="KZT",
                                billing_period="month",
                                source_text=val_div.text.strip()
                            ))
                            
            if raw_prices:
                plans.append(RawPlan(
                    source_id=type_val,
                    name=f"Cloud {features.get('vcpu', '?')}vCPU / {features.get('ram', '?')}",
                    url=self.URL,
                    prices=raw_prices,
                    features=features
                ))

        # Deduplicate plans keeping the first one (which has correct price, the duplicates from the slider have buggy DOM prices)
        unique_plans = {}
        for p in plans:
            if p.source_id not in unique_plans:
                unique_plans[p.source_id] = p

        return ExtractionResult(
            provider_key=self.PROVIDER_KEY,
            source_key=self.SOURCE_KEY,
            fetched_at=fetched_at,
            adapter_version=self.ADAPTER_VERSION,
            plans=list(unique_plans.values())
        )
