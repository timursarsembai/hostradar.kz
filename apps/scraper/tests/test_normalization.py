import pytest
from src.normalization.money import parse_money
from src.normalization.vps import normalize_vps_features

def test_parse_money():
    assert parse_money("5 000 ₸") == 500000
    assert parse_money("3120 тг/мес") == 312000
    assert parse_money("от 1000") == 100000
    assert parse_money("") is None
    assert parse_money(None) is None
    assert parse_money("Бесплатно") is None

def test_normalize_vps_features():
    raw_features = {
        "vcpu": "2",
        "ram": "4 ГБ",
        "storage": "50 ГБ",
        "storage_type": "nvme",
        "traffic": "Безлимитный"
    }
    
    normalized = normalize_vps_features(raw_features)
    
    assert normalized["vcpu_count"] == 2
    assert normalized["ram_mb"] == 4096
    assert normalized["storage_mb"] == 51200
    assert normalized["storage_type"] == "NVMe"
    assert normalized["traffic_limit_gb"] is None # "Безлимитный" is not parsed as int
    assert normalized["ipv4_count"] == 1 # Default
