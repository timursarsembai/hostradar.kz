import re
from typing import Any, Dict

def normalize_vps_features(features: Dict[str, Any]) -> Dict[str, Any]:
    """
    Normalizes a dictionary of raw features into the schema expected by PlanSnapshot.normalized_data
    `vcpu_count, cpu_model, ram_mb, storage_mb, storage_type, traffic_limit_gb, port_speed_mbps, ipv4_count, ipv6_supported, virtualization, location_city, managed, backup_included, os_license`
    """
    normalized = {
        "vcpu_count": _parse_int(features.get("vcpu")),
        "cpu_model": features.get("cpu_model"),
        "ram_mb": _parse_mb(features.get("ram")),
        "storage_mb": _parse_mb(features.get("storage")),
        "storage_type": _parse_storage_type(features.get("storage_type", features.get("storage", ""))),
        "traffic_limit_gb": _parse_gb(features.get("traffic")),
        "port_speed_mbps": _parse_int(features.get("port_speed")),
        "ipv4_count": _parse_int(features.get("ipv4_count", 1)), # usually 1 by default
        "ipv6_supported": _parse_bool(features.get("ipv6")),
        "virtualization": features.get("virtualization"),
        "location_city": features.get("location"),
        "managed": _parse_bool(features.get("managed")),
        "backup_included": _parse_bool(features.get("backup")),
        "os_license": features.get("os_license")
    }
    
    return normalized

def _parse_int(val: Any) -> int | None:
    if val is None:
        return None
    if isinstance(val, int):
        return val
    cleaned = re.sub(r'[^\d]', '', str(val))
    return int(cleaned) if cleaned else None

def _parse_mb(val: Any) -> int | None:
    if val is None:
        return None
    
    s = str(val).lower()
    num = _parse_int(s)
    if num is None:
        return None
        
    if "gb" in s or "гб" in s:
        return num * 1024
    if "tb" in s or "тб" in s:
        return num * 1024 * 1024
        
    return num # assume MB if not specified but usually explicitly MB

def _parse_gb(val: Any) -> int | None:
    if val is None:
        return None
    
    s = str(val).lower()
    num = _parse_int(s)
    if num is None:
        return None
        
    if "tb" in s or "тб" in s:
        return num * 1024
    if "mb" in s or "мб" in s:
        return num // 1024
        
    return num # assume GB

def _parse_storage_type(val: Any) -> str | None:
    if not val:
        return None
    s = str(val).lower()
    if "nvme" in s:
        return "NVMe"
    if "ssd" in s:
        return "SSD"
    if "hdd" in s:
        return "HDD"
    return None

def _parse_bool(val: Any) -> bool | None:
    if val is None:
        return None
    if isinstance(val, bool):
        return val
    s = str(val).lower()
    if s in ("yes", "да", "true", "1", "+"):
        return True
    if s in ("no", "нет", "false", "0", "-"):
        return False
    return None
