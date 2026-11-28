# Prueba: candidatos de Parfumo para los perfumes que siguen sin notas.
import json, re, sys, time
sys.path.insert(0, 'scraper')
from notas import get as pget, key
from urllib.parse import quote
d = json.load(open('data/perfumes.json')); n = json.load(open('data/notas.json'))
for it in d:
    if (n.get(key(it)) or {}).get('src'):
        continue
    q = '%s %s' % (it['brand'], it['name'])
    h = pget('https://www.parfumo.com/s_perfumes_x.php?in=1&filter=' + quote(q)) or ''
    res = re.findall(r'<div class="name">\s*<a href="https://www\.parfumo\.com/Perfumes/([^"]+)">(.*?)</a>\s*<span class="brand">.*?<a [^>]*>(.*?)</a>', h, re.S)
    print('%%', key(it), '->', [(u, re.sub(r'<[^>]+>', ' ', nm).strip()[:45]) for u, nm, b in res[:6]], flush=True)
    time.sleep(1.2)
