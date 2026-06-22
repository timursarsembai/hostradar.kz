import os
import pytest
from src.providers.ps_kz.vps_adapter import PsKzVpsAdapter

def test_ps_kz_vps_adapter_with_fixture():
    fixture_path = os.path.join(os.path.dirname(__file__), "fixtures", "ps_kz_vps.html")
    
    with open(fixture_path, "r", encoding="utf-8") as f:
        html_content = f.read()
        
    adapter = PsKzVpsAdapter()
    result = adapter.fetch_and_parse(html_content)
    
    # Check Result Metadata
    assert result.provider_key == "ps-kz"
    assert result.source_key == "ps-kz-vps"
    assert len(result.plans) == 2
    
    # Check Plan 1
    plan1 = result.plans[0]
    assert plan1.name == "VPS Cloud 1"
    assert plan1.category == "vps"
    assert len(plan1.prices) == 1
    assert plan1.prices[0].amount == "3 120 тг/мес"
    
    # Check Plan 2
    plan2 = result.plans[1]
    assert plan2.name == "VPS Cloud 2"
    assert plan2.features["ram"] == "8 ГБ"
