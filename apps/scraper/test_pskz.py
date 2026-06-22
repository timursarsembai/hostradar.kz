import requests
import json
import re

r = requests.get('https://ps.kz/hosting/vps')

with open('fixtures/ps_kz_vps_full.html', 'w', encoding='utf-8') as f:
    f.write(r.text)

print("Basic-1 in text:", "Basic-1" in r.text)
print("3750 in text:", "3750" in r.text)

# Find all self.__next_f or similar script contents
scripts = re.findall(r'<script[^>]*>(.*?)</script>', r.text, re.DOTALL)
for i, s in enumerate(scripts):
    if '3750' in s or 'Basic-1' in s:
        print(f"Found in script {i}")
        with open(f'fixtures/script_{i}.js', 'w', encoding='utf-8') as f:
            f.write(s)
