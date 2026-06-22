import re
from typing import Optional, Tuple

def parse_money(raw_amount: str) -> Optional[int]:
    """
    Parses a raw string like '5 000 ₸', '3120 тг/мес', 'от 1000' and returns minor units (tiyn)
    e.g. '5000' -> 500000
    """
    if not raw_amount:
        return None
        
    # Remove all whitespace, non-breaking spaces, and common currency symbols
    cleaned = re.sub(r'[^\d]', '', raw_amount)
    
    if not cleaned:
        return None
        
    try:
        # Convert to tiyn (minor units)
        amount_kzt = int(cleaned)
        return amount_kzt * 100
    except ValueError:
        return None
