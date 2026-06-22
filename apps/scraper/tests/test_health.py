import os
from unittest.mock import patch
from src.health import check_db_connection

def test_db_connection_no_url():
    with patch.dict(os.environ, clear=True):
        assert check_db_connection() is False
