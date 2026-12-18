"""Informe semanal: abre una incidencia con lo que ha cambiado en 7 días (GitHub la manda por email).

Compara data/perfumes.json con la versión de hace una semana (historial de git).
"""
import json
import subprocess
import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from avisos import best, gh, REPO, WEB, SHOPS

ROOT = Path(__file__).resolve().parent.parent


def old_items(days=7):
    # en la pasada de precios el repositorio llega sin historial: se trae solo lo de la última semana y pico
    subprocess.run(["git", "fetch", "-q", "--shallow-since=%d days ago" % (days + 2), "origin"], cwd=ROOT, capture_output=True)
    rev = subprocess.run(["git", "rev-list", "-1", "--before=%d days ago" % days, "HEAD"], cwd=ROOT,
                         capture_output=True, text=True).stdout.strip()
    if not rev:
        return {}
    txt = subprocess.run(["git", "show", rev + ":data/perfumes.json"], cwd=ROOT, capture_output=True, text=True).stdout
    return {i["id"]: i for i in json.loads(txt or "[]")}


def report(now, old, estado, today):
    then = today - timedelta(days=7)
    name = lambda i: "%s %s %s ml" % (i["brand"], i["name"], i["ml"])
    priced = [i for i in now if best(i, today)]
    new = [i for i in now if i["id"] not in old]
    gained = [i for i in priced if not (old.get(i["id"]) and best(old[i["id"]], then))]
    drops = []
    for i in priced:
        o = old.get(i["id"])
        b0 = o and best(o, then)
        b1 = best(i, today)
        fresh = sum(1 for v in (i.get("prices") or {}).values() if v.get("p") and v.get("stock") is not False and v.get("d", "") >= (today - timedelta(days=14)).isoformat())
        if b0 and b1[0] < b0[0] * 0.95 and fresh >= 2:   # con una sola tienda no es una bajada contrastada
            drops.append((b1[0] / b0[0] - 1, i, b0[0], b1))
    drops.sort(key=lambda x: x[0])
    desc = sum(len(i.get("descartadas") or []) - len((old.get(i["id"]) or {}).get("descartadas") or []) for i in now)
    shops = estado.get("tiendas") or {}
    bad = sorted(s for s, v in shops.items() if v.get("bloqueada", 0) + v.get("sin_precio", 0) > v.get("ok", 0))
    L = ["Semana hasta el %s." % today.strftime("%d-%m-%Y"), "",
         "- Perfumes: **%d**, con precio **%d** (%+d nuevos con precio esta semana)" % (len(now), len(priced), len(gained)),
         "- Añadidos al catálogo: %d" % len(new),
         "- Fichas de tienda descartadas por erróneas: %d" % max(desc, 0),
         "- Tiendas con más fallos que aciertos en la última pasada: %s" % (", ".join(bad) or "ninguna"), ""]
    if drops:
        L += ["**Mayores bajadas de la semana**", ""]
        L += ["- [%s](%sp/%s.html): %.2f € → %.2f € en %s (%.0f %%)" % (name(i), WEB, i["id"], p0, b[0], SHOPS.get(b[1], ((i["prices"]["idealo"].get("tienda") or "otra tienda") + " (vía Idealo)") if b[1] == "idealo" else b[1].capitalize()), d * 100) for d, i, p0, b in drops[:10]]
        L.append("")
    sin = [i for i in now if not best(i, today)]
    if sin:
        L += ["**Sin precio (%d):** %s" % (len(sin), ", ".join(name(i) for i in sin[:20])), ""]
    L.append("Web: " + WEB)
    return "\n".join(L)


def main():
    today = date.today()
    now = json.loads((ROOT / "data/perfumes.json").read_text())
    estado = json.loads((ROOT / "data/estado.json").read_text())
    body = report(now, old_items(), estado, today)
    print(body)
    title = "Informe semanal %s" % today.strftime("%d-%m-%Y")
    if "--si-falta" in sys.argv and today.weekday() != 0:
        print("informe: hoy no es lunes")
        return
    if "--si-falta" in sys.argv or "--publicar" in sys.argv:
        # el programado de los lunes y el de la pasada pueden coincidir o retrasarse un día: uno por semana
        recent = (today - timedelta(days=5)).isoformat()
        if any(i.get("title", "").startswith("Informe semanal") and i.get("created_at", "") >= recent
               for i in gh("repos/%s/issues?state=all&per_page=20" % REPO) or []):
            print("informe: ya hay uno de esta semana")
            return
        gh("repos/%s/issues" % REPO, data={"title": title, "body": body})

if __name__ == "__main__":
    main()
