import time
from typing import Optional

# In-memory share-link cache: {key: (value, expires_at)}.
# Single-instance deploy ke liye kaafi hai; restart par links expire.
_cache: dict = {}

def set_cache(key: str, value: dict, ttl_seconds: int = 86400) -> None:
    _cache[key] = (value, time.time() + ttl_seconds)

def get_cache(key: str) -> Optional[dict]:
    entry = _cache.get(key)
    if entry is None:
        return None
    value, expires_at = entry
    if time.time() >= expires_at:
        del _cache[key]
        return None
    return value
