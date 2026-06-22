import argparse
import sys
import os
from src.providers.ps_kz.vps_adapter import PsKzVpsAdapter
from src.providers.hoster_kz.vps_adapter import HosterKzVpsAdapter
from src.persistence.repository import ScraperRepository
from dotenv import load_dotenv

ADAPTERS = {
    "ps-kz": PsKzVpsAdapter,
    "hoster-kz": HosterKzVpsAdapter
}

def main():
    # Load dotenv from project root if running from apps/scraper
    env_path = os.path.join(os.path.dirname(__file__), "..", "..", "..", ".env")
    if os.path.exists(env_path):
        load_dotenv(env_path)
    else:
        load_dotenv()
        
    parser = argparse.ArgumentParser(description="HostRadar Scraper CLI")
    parser.add_argument("--provider", type=str, required=True, help="Provider key to scrape")
    parser.add_argument("--fixture", type=str, help="Path to local HTML fixture (optional)")
    
    args = parser.parse_args()
    
    if args.provider in ADAPTERS:
        adapter = ADAPTERS[args.provider]()
        html_content = None
        if args.fixture:
            with open(args.fixture, "r", encoding="utf-8") as f:
                html_content = f.read()
                
        print(f"Scraping {args.provider}...")
        result = adapter.fetch_and_parse(html_content)
        
        print(f"Extracted {len(result.plans)} plans.")
        for p in result.plans:
            print(f"- {p.name}: {p.prices[0].amount if p.prices else 'No price'}")
        
        repo = ScraperRepository()
        try:
            repo.save_extraction_result(result)
            print("Successfully saved to database.")
        finally:
            repo.close()
    else:
        print(f"Unknown provider: {args.provider}")
        sys.exit(1)

if __name__ == "__main__":
    main()
