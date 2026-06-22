from bs4 import BeautifulSoup

with open('hoster_vps.html', 'r', encoding='utf-8') as f:
    soup = BeautifulSoup(f.read(), 'html.parser')

forms = soup.find_all("form", action="/cloud/vps/order/")
for form in forms:
    type_input = form.find("input", {"name": "type"})
    if not type_input: continue
    val = type_input.get("value")
    
    # Check if form is inside the "Configurator" block
    if form.find_parent(attrs={"id": "vps-configurator"}) or form.find_parent(class_="calc"):
        print(f"Skipping {val} (in configurator)")
        continue
    
    parent_id = form.parent.get('id', '') if form.parent else ''
    print(f"Plan: {val} | Parent class: {form.parent.get('class')} | Grandparent class: {form.parent.parent.get('class')}")
