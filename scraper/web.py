"""Datos ligeros para la web, a partir de data/perfumes.json (que sigue siendo el original de los scripts).

- data/web.json: lo que necesita la portada y el catálogo; el historial va resumido en "h", el mejor
  precio de cada día de los últimos 120 días.
- data/historial.json: precio de cada tienda y día de los últimos 120 días, solo para la gráfica de la
  ficha; la web lo pide la primera vez que se abre una ficha.
"""
import json
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DAYS = 120
KEEP = ("id", "brand", "name", "conc", "ml", "tier", "urls", "images", "target")
PRICE_KEYS = ("p", "d", "stock", "via", "note", "tienda")


def build(items, today):
    cut = (today - timedelta(days=DAYS)).isoformat()
    web, hist = [], {}
    for it in items:
        h = [x for x in it.get("history") or [] if x.get("d", "") >= cut and x.get("p")]
        daily = {}
        for x in h:
            if x["d"] not in daily or x["p"] < daily[x["d"]]:
                daily[x["d"]] = x["p"]
        o = {k: it[k] for k in KEEP if it.get(k) not in (None, "", {}, [])}
        o["prices"] = {s: {k: v[k] for k in PRICE_KEYS if k in v} for s, v in (it.get("prices") or {}).items() if v and v.get("p")}
        o["h"] = sorted(daily.items())
        web.append(o)
        if h:
            hist[it["id"]] = sorted([x["d"], x["s"], x["p"]] for x in h)
    return web, hist


def main():
    items = json.loads((ROOT / "data/perfumes.json").read_text())
    web, hist = build(items, date.today())
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "data/web.json").write_text(dump(web))
    (ROOT / "data/historial.json").write_text(dump(hist))
    print("web.json %d KB, historial.json %d KB" % (len(dump(web)) // 1024, len(dump(hist)) // 1024))


if __name__ == "__main__":
    main()
