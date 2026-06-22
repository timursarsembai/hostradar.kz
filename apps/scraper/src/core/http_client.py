import time
import requests
import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

USER_AGENT = "KZHostingMonitorBot/1.0 (+https://hostradar.kz/bot; contact@hostradar.kz)"

def fetch_url(url: str, method: str = "GET", headers: Optional[Dict[str, str]] = None, params: Optional[Dict[str, Any]] = None, max_retries: int = 2) -> requests.Response:
    if headers is None:
        headers = {}
    
    headers.setdefault("User-Agent", USER_AGENT)
    
    for attempt in range(max_retries + 1):
        try:
            # exponential backoff: 2s, 4s, 8s...
            if attempt > 0:
                sleep_time = 2 ** attempt
                logger.info(f"Retrying {url} in {sleep_time} seconds (attempt {attempt}/{max_retries})")
                time.sleep(sleep_time)
                
            response = requests.request(method, url, headers=headers, params=params, timeout=10)
            response.raise_for_status()
            return response
        except requests.RequestException as e:
            if attempt == max_retries:
                logger.error(f"Failed to fetch {url} after {max_retries} retries: {e}")
                raise
            else:
                logger.warning(f"Error fetching {url}: {e}")

    raise Exception(f"Failed to fetch {url}")
