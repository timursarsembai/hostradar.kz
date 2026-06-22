import json
from bs4 import BeautifulSoup
import os

filepath = os.path.join(os.path.dirname(__file__), "..", "fixtures", "ps_kz_vps.html")
with open(filepath, "r", encoding="utf-8") as f:
    soup = BeautifulSoup(f.read(), "html.parser")
    script = soup.find("script", id="__NEXT_DATA__")
    if script:
        data = json.loads(script.string)
        outpath = os.path.join(os.path.dirname(__file__), "..", "fixtures", "ps_kz_vps.json")
        with open(outpath, "w", encoding="utf-8") as out:
            json.dump(data, out, indent=2, ensure_ascii=False)
        print("Success! Saved JSON to fixtures/ps_kz_vps.json")
    else:
        print("No __NEXT_DATA__ found.")
