import os
import sys
import psycopg2
from psycopg2 import OperationalError
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".env"))

def check_db_connection() -> bool:
    db_url = os.environ.get("DATABASE_URL")
    if not db_url:
        print("Error: DATABASE_URL not set")
        return False
        
    if "?" in db_url:
        db_url = db_url.split("?")[0]

    try:
        conn = psycopg2.connect(db_url)
        with conn.cursor() as cur:
            cur.execute("SELECT 1")
            cur.fetchone()
        conn.close()
        print("Database connection successful.")
        return True
    except OperationalError as e:
        print(f"Database connection failed: {e}")
        return False

if __name__ == "__main__":
    success = check_db_connection()
    sys.exit(0 if success else 1)
