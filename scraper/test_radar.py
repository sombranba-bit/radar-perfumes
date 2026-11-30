"""Pruebas del extractor con páginas de ejemplo (python scraper/test_radar.py)."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from radar import extract, parse_chollos, to_float, plausible, moved_to_listing

def ld(o): return '<script type="application/ld+json">' + json.dumps(o) + '</script>'

# 1. Varias ofertas, cada una con su tamaño
multi = ld({"@type": "Product", "name": "Boss Bottled EDT", "offers": [
    {"@type": "Offer", "name": "50 ml", "price": "39.95", "priceCurrency": "EUR", "availability": "https://schema.org/InStock"},
    {"@type": "Offer", "name": "100 ml", "price": "52.50", "priceCurrency": "EUR", "availability": "https://schema.org/OutOfStock"},
    {"@type": "Offer", "name": "200 ml", "price": "74.90", "priceCurrency": "EUR"}]})
assert extract(multi, 100, "https://x.es/boss") == (52.5, False, "jsonld")
assert extract(multi, 200, "https://x.es/boss")[0] == 74.9

# 2. ProductGroup con variantes
group = ld({"@type": "ProductGroup", "name": "Sauvage", "hasVariant": [
    {"@type": "Product", "name": "Sauvage EDT 60 ml", "offers": {"@type": "Offer", "price": 89, "priceCurrency": "EUR"}},
    {"@type": "Product", "name": "Sauvage EDT 100 ml", "offers": {"@type": "Offer", "price": 112.5, "priceCurrency": "EUR"}}]})
assert extract(group, 100, "https://x.es/sauvage")[0] == 112.5

# 3. Un solo producto sin tamaño en la oferta: solo vale si la URL lo dice
one = ld({"@type": "Product", "name": "Le Male", "offers": {"@type": "Offer", "price": "61,95", "priceCurrency": "EUR"}})
assert extract(one, 125, "https://brasty.es/le-male-edt-125-ml")[0] == 61.95
assert extract(one, 125, "https://x.es/le-male")[0] is None

# 4. Respaldo por texto: "100 ml" seguido de precio; no confundir con el tamaño vecino
txt = "<div>Tamaño <b>50 ml</b> 41,20 €</div><div><b>100 ml</b> <span>58,90&nbsp;€</span></div>"
assert extract(txt, 100, "https://x.es/p")[:1] == (58.9,)
assert extract(txt, 200, "https://x.es/p")[0] is None

# 5. Moneda distinta se ignora
usd = ld({"@type": "Product", "name": "Aventus 100 ml", "offers": {"price": 300, "priceCurrency": "USD"}})
assert extract(usd, 100, "https://x.com/a")[0] is None

# 6. Números y control de saltos absurdos
assert to_float("1.234,56") == 1234.56 and to_float("44,6") == 44.6
assert plausible(50, 48) and not plausible(10, 48) and not plausible(200, 48) and plausible(30, None)

# 7. Chollometro (formato data-vue3 de Pepper)
import html
th = {"props": {"thread": {"threadId": 123, "title": "Boss Bottled 200 ml", "price": 49.9, "isExpired": False,
      "merchant": {"merchantName": "Notino"}, "shareableLink": "https://www.chollometro.com/ofertas/boss-123"}}}
page = '<article data-vue3="%s"></article>' % html.escape(json.dumps(th), quote=True)
assert parse_chollos(page) == [{"id": 123, "t": "Boss Bottled 200 ml", "p": 49.9, "shop": "Notino", "url": "https://www.chollometro.com/ofertas/boss-123", "expired": False}]
fb = '<a href="https://www.chollometro.com/ofertas/yara-lattafa-100ml-456" title="Yara 100 ml">x</a>'
assert parse_chollos(fb)[0]["id"] == 456
print("OK: todas las pruebas pasan")

# 8. Pasada completa de un perfume con respuestas simuladas
import radar
radar.time.sleep = lambda s: None
class R:
    def __init__(s, code, text): s.status_code, s.text = code, text
pages = {"https://a.es/boss": R(200, multi), "https://b.es/boss": R(403, ""),
         "https://c.es/boss-100ml": R(200, ld({"@type": "Product", "offers": {"price": "9.99", "priceCurrency": "EUR"}}))}
it = {"brand": "Hugo Boss", "name": "Boss Bottled", "ml": 100, "urls": {"notino": "https://a.es/boss", "sephora": "https://b.es/boss", "laguna": "https://c.es/boss-100ml", "primor": "https://p.es"},
      "prices": {"laguna": {"p": 45.0, "d": "2026-10-01"}}, "history": []}
stats = {}
radar.update_perfume(it, lambda u: pages[u], stats, "2026-10-25")
assert it["prices"]["notino"] == {"p": 52.5, "d": "2026-10-25", "auto": True, "gh": True, "stock": False}
assert it["prices"]["laguna"]["p"] == 45.0          # 9,99 € descartado por absurdo
assert stats["sephora"]["bloqueada"] == 1 and stats["laguna"]["dudoso"] == 1 and "primor" not in stats
assert it["history"] == [] and it["checked"]        # agotado no entra en el histórico
print("OK: pasada simulada")

# 9. Limpieza de precios disparatados y bandas por método
it = {"prices": {"a": {"p": 75.95, "auto": True}, "b": {"p": 74.0, "auto": True}, "c": {"p": 132.1, "auto": True, "gh": True}, "n": {"p": 130, "auto": True, "d": "2026-10-12"}, "m": {"p": 76, "auto": False}},
      "history": [{"d": "x", "s": "c", "p": 132.1}, {"d": "x", "s": "a", "p": 75.95}]}
assert radar.clean_outliers(it, "x") == ["c"] and "c" not in it["prices"] and "m" in it["prices"] and "n" in it["prices"] and len(it["history"]) == 1
assert not plausible(64.95, 94.95, "texto") and plausible(64.95, 94.95, "jsonld") and not plausible(30, None, "texto")
it = {"urls": {"paco": "https://p/tous-l-eau"}, "prices": {"paco": {"p": 22.95, "gh": True}, "a": {"p": 49.9}, "b": {"p": 52.0}, "c": {"p": 48.0}},
      "history": [{"d": "x", "s": "paco", "p": 22.95}]}
assert radar.clean_outliers(it, "x") == ["paco (bajo)"] and "paco" not in it["urls"] and it["descartadas"] == ["https://p/tous-l-eau"] and it["history"] == []
it = {"urls": {}, "prices": {"arenal": {"p": 20, "gh": True, "via": "idealo"}, "a": {"p": 49.9}, "b": {"p": 52.0}}}
assert radar.clean_outliers(it, "x") == []     # con solo 2 tiendas en contra no se toca
print("OK: limpieza")

# 10. Prueba de tiendas
ok = radar.probe_page(lambda u: R(200, "<title>Boss</title>" + "Boss Bottled 49,95 € " * 4), "https://t.es")
bl = radar.probe_page(lambda u: R(403, "Access denied"), "https://t.es")
cap = radar.probe_page(lambda u: R(200, "<div class=g-recaptcha>captcha</div>"), "https://t.es")
assert ok["estado"] == "con precios" and bl["estado"] == "bloqueada" and cap["estado"] == "bloqueada"
print("OK: prueba de tiendas")

# 11. Casos reales vistos en GitHub
lf = ld({"@type": "ProductGroup", "hasVariant": [{"@type": "Product", "name": "Bleu Noir Eau de Parfum - 100ml",
      "description": "Disponible también en 50 ml", "offers": {"@type": "Offer", "price": "66.90", "priceCurrency": "EUR"}}]})
assert extract(lf + "<span>Coste de entrega: 3,99€</span>", 100, "https://www.lookfantastic.es/x/12127921.html")[0] == 66.9
mag = ('<script>{"attributes":{"93":{"options":[{"id":"1","label":"50 ml","products":["126295"]},{"id":"2","label":"100 ml","products":["126294"]}]}},'
       '"optionPrices":{"126295":{"finalPrice":{"amount":47.95}},"126294":{"finalPrice":{"amount":59.95}}}}</script>')
assert extract(ld({"@type": "Product", "name": "Explorer EDP", "offers": [{"price": 47.95, "priceCurrency": "EUR"}]}) + mag, 100, "https://www.perfumeriasavenida.com/explorer-edp-mont-blanc") == (59.95, None, "variantes")
th1 = '<div data-vue3=\'%s\'></div>' % json.dumps({"props": {"thread": {"threadId": "77", "title": "Hugo Man EDT 125 ml", "price": 29.9, "isExpired": True}}})
assert parse_chollos(th1)[0]["expired"] is True and parse_chollos(th1)[0]["id"] == 77
assert parse_chollos('<a href="https://www.chollometro.com/ofertas/hugo-man-edt-125ml-2042605" data-t=\'threadLink\'>')[0]["t"] == "Hugo man edt 125ml"
print("OK: casos reales")

# 12. Buscar la ficha en una página de resultados
res = ('<a href="/es/c/perfumes/01">Perfumes</a><a href="/es/p/5010218001">BOSS Bottled Night Eau de Toilette</a>'
       '<a href="/es/p/3001055018">HUGO BOSS Boss Bottled Eau de Toilette 100 ml</a><a href="https://otra.com/p/boss-bottled">x</a>')
it = {"id": "hb", "brand": "Hugo Boss", "name": "Boss Bottled", "conc": "EDT", "ml": 100}
assert radar.best_link(res, "https://www.douglas.es/es/search?q={q}", it) == "https://www.douglas.es/es/p/3001055018"
assert radar.best_link('<a href="/es/p/1">Boss Bottled Night 100 ml</a>', "https://www.douglas.es/es/search?q={q}", it) is None
assert radar.best_link("<a href='/x'>nada</a>", "https://www.douglas.es/es/search?q={q}", it) is None
seen = []
it2 = dict(it, urls={"lookfantastic": "https://ya.es/x"})
n = radar.discover(it2, lambda u: (seen.append(u), R(200, res))[1], "2026-10-25", 2)
assert n == 2 and it2["urls"]["douglas"].endswith("3001055018") and "lookfantastic" not in seen[0] and len(seen) == 2
assert radar.discover(it2, lambda u: R(200, res), "2026-10-26", 5) == 0 or it2["buscado"]
print("OK: buscar fichas")

# 13. Precio + precio por 100 ml (tamaño deducido)
douglas = ('<span aria-label="precio de venta recomendado 78,99 €">78,99 €</span><span aria-label="Actualmente 45,99 €">45,99 €</span>'
           '<span aria-label="Precio 153,30 € por 100 mililitro">153,30 €<!-- --> / <!-- -->100<!-- --> <!-- -->ml</span>'
           '<span>97,00 €</span><span aria-label="Actualmente 55,99 €">55,99 €</span><span>111,98 € / 100 ml</span>')
assert extract(douglas, 30, "https://www.douglas.es/es/p/1")[:1] == (45.99,) and extract(douglas, 50, "https://www.douglas.es/es/p/1")[0] == 55.99
pc = ('<div class="contPrecioNuevo"> 74,81 € </div><div class="pricePer100">100 ml / 37,40 €</div>'
      '<div class="contPrecioNuevo"> 50,55 € </div><div class="pricePer100">100 ml / 50,55 €</div>'
      '<div class="contPrecioNuevo"> 37,81 € </div><div class="pricePer100">100 ml / 126,03 €</div>')
assert extract(ld({"@type": "Product", "name": "BOSS BOTTLED", "offers": [{"price": "74.81", "priceCurrency": "EUR"}]}) + pc, 100, "https://www.perfumesclub.com/es/x/p_23010/")[0] == 50.55
assert extract(pc, 30, "https://x")[0] == 37.81 and extract(pc, 200, "https://x")[0] == 74.81
assert extract('<b>100 ml / 126,03 €</b>', 100, "https://x")[0] is None
print("OK: precio por 100 ml")

# 14. Douglas: el precio por 100 ml aparece dos veces y no debe pasar por precio de frasco
dg = ('<span aria-label="Actualmente 51,29 €">51,29 €</span><span aria-label="Precio 341,93 € por 100 mililitro">341,93 €<!-- --> / <!-- -->100<!-- --> <!-- -->ml</span>'
      '<span aria-label="Actualmente 77,00 €">77,00 €</span><span aria-label="Precio 102,67 € por 100 mililitro">102,67 €<!-- --> / <!-- -->100<!-- --> <!-- -->ml</span>')
assert extract(dg, 100, "https://www.douglas.es/es/p/1")[0] is None and extract(dg, 75, "https://www.douglas.es/es/p/1")[0] == 77.0 and extract(dg, 15, "https://x")[0] == 51.29
# 15. Avenida: bloques por tamaño
av = ''.join('<div class="g" data-child-id="%s" style="display: none;"><div class="main-image"><img src="x.jpg" alt="Terre D&#039;Hermès EDT | %s ml"></div></div>' % (c, m) for c, m in (("126350", 50), ("126349", 100)))
av += ''.join('<div class="prices" data-child-id="%s" style="display: none;"><span class="original-price">%s€</span><span class="current-price">%s€</span></div>' % x for x in (("126350", "79,00", "61,95"), ("126349", "112,00", "87,95")))
assert extract(av, 100, "https://www.perfumeriasavenida.com/terre-d-hermes-edt-hermes")[:1] == (87.95,) and extract(av, 50, "https://x")[0] == 61.95
print("OK: Douglas y Avenida")

# 16. JSON-LD cuyo texto lleva &quot; (Lookfantastic): no hay que desescapar antes de leerlo
q = '<script type="application/ld+json">{"@type":"ProductGroup","hasVariant":[{"@type":"Product","name":"L\'Eau d\'Issey 100ml","description":"el &quot;agua&quot; 50 ml","offers":{"price":"43.95","priceCurrency":"EUR"}}]}</script>'
assert extract(q + "<span>3,99€</span>", 100, "https://www.lookfantastic.es/x/1.html")[0] == 43.95
print("OK: JSON-LD con &quot;")

# 17. Foto del producto
assert radar.product_image(ld({"@type": "Product", "name": "X", "image": ["https://cdn.x/a.jpg", "https://cdn.x/b.jpg"]})) == "https://cdn.x/a.jpg"
assert radar.product_image(ld({"@type": "ProductGroup", "hasVariant": [{"@type": "Product", "image": {"url": "https://cdn.x/c.jpg"}}]})) == "https://cdn.x/c.jpg"
assert radar.product_image('<meta property="og:image" content="https://cdn.x/og.jpg">') == "https://cdn.x/og.jpg"
assert radar.product_image("<p>nada</p>") is None
it3 = {"brand": "B", "name": "N", "ml": 100, "urls": {"paco": "https://p.es/x"}, "prices": {}, "history": []}
radar.update_perfume(it3, lambda u: R(200, ld({"@type": "Product", "name": "N 100 ml", "image": "https://p.es/n.jpg", "offers": {"price": "40", "priceCurrency": "EUR"}})), {}, "2026-11-12")
assert it3["images"] == {"paco": "https://p.es/n.jpg"} and it3["prices"]["paco"]["p"] == 40.0
print("OK: fotos")
assert radar.product_image('<meta property="og:image" content="https://cdn.idealo.com/images/product/599824/es_ES/0/gross.jpg">') is None
print("OK: sin fotos de relleno")
# Lookfantastic: dos versiones de 100 ml, una agotada y más cara
lf = '<script type="application/ld+json">{"@type":"ProductGroup","hasVariant":[{"@type":"Product","name":"Eros 100ml","offers":{"@type":"Offer","sku":"14271424","availability":"https://schema.org/OutOfStock","price":113.49,"priceCurrency":"EUR"}},{"@type":"Product","name":"Eros 100ml","offers":{"@type":"Offer","sku":"11034083","availability":"https://schema.org/InStock","price":61.95,"priceCurrency":"EUR"}}]}</script>'
assert radar.extract(lf, 100, "https://www.lookfantastic.es/p/x/11034083/")[:2] == (61.95, True)
# Variantes con el mismo nombre y distinto tamaño: manda el código de la ficha, no el precio más bajo
lf2 = lf.replace('"sku":"14271424","availability":"https://schema.org/OutOfStock","price":113.49', '"sku":"17041761","availability":"https://schema.org/InStock","price":94.95')
assert radar.extract(lf2, 100, "https://www.lookfantastic.es/p/la-bomba-80ml/17041761/")[0] == 94.95
assert radar.extract(lf2, 100, "https://www.lookfantastic.es/p/la-bomba-80ml/99999999/")[0] is None
print("OK: Lookfantastic con varias versiones")
# Ofertas de otras tiendas en Idealo
li = lambda shop, title, price: f'<li class="productOffers-listItem row row-24 " data-trx-click-data=\'{{&#034;shop_id&#034;:&#034;{shop}&#034;}}\'><div class="productOffers-listItemTitle"><a>{title}</a></div><div class="productOffers-listItemOfferPrice"> {price} € 620,00 €/l</div><a href="/relocator/relocate?categoryId=8694&amp;offerKey=5de4&amp;price={price.replace(",", ".")}&amp;productid=200588019&amp;sid={shop}&amp;type=offer&amp;pos=3">Ver oferta</a></li>'
pg = "<ul>" + li("298684", "Versace Eros Eau de Toilette 100 ml", "62,00") + li("298684", "Versace Eros 50 ml", "41,00") + li("324169", "Eros EDT 100ml estuche", "50,00") + li("317847", "Eros 100 ml", "54,95") + li("285297", "Eros 100 ml", "30,00") + "</ul>"
assert radar.idealo_offers(pg, 100) == {"notino": 62.0, "druni": 54.95}, radar.idealo_offers(pg, 100)
print("OK: ofertas de Idealo")
# Sephora: datos internos con precio y precio por 100 ml (texto escapado como en la página)
sp = r'{\"isAvailable\":true,\"format\":\"Standard\",\"promotion\":\"$undefined\",\"pricePerUnit\":\"70,00 € / 100ml\",\"price\":35,\"x\":1},{\"isAvailable\":true,\"format\":\"Standard\",\"promotion\":\"$undefined\",\"pricePerUnit\":\"51,00 € / 100ml\",\"price\":51,\"x\":1},{\"isAvailable\":true,\"format\":\"Gift_Set\",\"promotion\":\"$undefined\",\"pricePerUnit\":\"57,00 € / 100ml\",\"price\":57}'
assert radar.extract(sp, 100, "https://www.sephora.es/p/boss-bottled-P2384.html")[:2] == (51.0, True), radar.extract(sp, 100, "https://www.sephora.es/p/x")
assert radar.extract(sp, 50, "https://www.sephora.es/p/boss-bottled-P2384.html")[0] == 35.0
print("OK: Sephora")
assert radar.plausible(87, 57.45, "variantes", "sephora") and not radar.plausible(87, 57.45, "variantes", "sabina")
print("OK: margen de precio de catálogo")
# Descubrimiento: no coger otra concentración ni "Pure Musc" cuando buscas For Her
it = {"name": "Le Male Le Parfum", "brand": "Jean Paul Gaultier", "conc": "EDP", "ml": 125}
pg = '<a href="https://www.lookfantastic.es/p/jean-paul-gaultier-le-male-eau-de-toilette-125ml/10076089/">x</a>'
assert radar.best_link(pg, "https://www.lookfantastic.es/search?q={q}", it) is None
it = {"name": "For Her", "brand": "Narciso Rodriguez", "conc": "EDP", "ml": 100}
pg = '<a href="https://www.lookfantastic.es/p/narciso-rodriguez-pure-musc-for-her-eau-de-parfum-100ml/12127907/">x</a><a href="https://www.lookfantastic.es/p/narciso-rodriguez-for-her-eau-de-parfum-100ml/10822240/">y</a>'
assert radar.best_link(pg, "https://www.lookfantastic.es/search?q={q}", it).endswith("/10822240/")
print("OK: descubrimiento sin versiones equivocadas")

# 20-nov: la ficha lista sus tamaños y el buscado no está -> sin precio (antes cogía otro tamaño del texto)
paco = ld({"@type": "ProductGroup", "name": "CHROME", "hasVariant": [
    {"@type": "Product", "name": "CHROME 50ml", "offers": {"@type": "Offer", "price": 38.9, "priceCurrency": "EUR"}},
    {"@type": "Product", "name": "CHROME 200ml", "offers": {"@type": "Offer", "price": 116, "priceCurrency": "EUR"}}]}) + "<p>100 ml 116,00 €</p>"
assert extract(paco, 100, "https://www.pacoperfumerias.com/azzaro-chrome-735.html") == (None, None, "sin-tamaño")
# Lookfantastic vende a precio de catálogo: hasta 2,5 veces la mediana de las demás
assert plausible(104.65, 44.65, "jsonld", "lookfantastic") and not plausible(104.65, 44.65, "jsonld", "paco")
print("ok 20-nov")

# 20-nov: ficha retirada que redirige a una categoría (Sephora, Acqua di Parma)
assert moved_to_listing("https://www.sephora.es/p/colonia-P123.html", "https://www.sephora.es/todos-los-productos/perfume/perfume-hombre/agua-de-colonia-c297819/")
assert not moved_to_listing("https://sephora.es/Perfume/Gentleman/P3275011", "https://www.sephora.es/p/gentleman---eau-de-parfum-P3275011.html")
print("ok fichas retiradas")

# 20-nov: la página de resultados de Parejo no es una ficha; "Le Parfum" no es el eau de parfum
from radar import best_link
lp = {"brand": "Yves Saint Laurent", "name": "Libre Le Parfum", "conc": "Parfum", "ml": 90}
pg = '<a href="/busqueda?s=libre+le+parfum">Libre Le Parfum</a><a href="/perfumes/libre-vapo-90-ml-eau-de-parfum-yves-saint-laurent">Libre Eau de Parfum 90 ml</a>'
assert best_link(pg, "https://www.joyeriaparejo.com/busqueda?s={q}", lp) is None
print("ok parejo")

# 20-nov: nombre de una letra (Dolce & Gabbana Q)
q = {"brand": "Dolce & Gabbana", "name": "Q", "conc": "EDP", "ml": 100}
pg = '<a href="/perfumes/dolce-gabbana-q-eau-de-parfum-100ml-mujer">Dolce&Gabbana Q Eau de Parfum 100 ml</a><a href="/perfumes/dolce-gabbana-the-one-edp">The One</a>'
assert best_link(pg, "https://www.joyeriaparejo.com/busqueda?s={q}", q).endswith("q-eau-de-parfum-100ml-mujer")
print("ok nombre corto")

# 10b. Shopify (Avenida): variantes con el precio en céntimos; Avenida manda a /collections/ si el producto ya no está
shop = '<script>var meta={"product":{"price":4995,"variants":[{"id":1,"title":"30 ml","price":4995,"available":true},{"id":2,"title":"80 ml","price":8995,"available":false}]}};</script>'
assert extract(shop, 80, "https://www.perfumeriasavenida.com/products/good-girl") == (89.95, False, "variantes")
assert moved_to_listing("https://www.perfumeriasavenida.com/la-vie-est-belle", "https://www.perfumeriasavenida.com/collections/lancome")
eci = '<a href="/perfumeria/A1-pr-eau-de-parfum-versace-eros-30-ml/">Versace Eros</a><a href="/perfumeria/A2-pr-eau-de-parfum-versace-eros-100-ml/">Versace Eros</a>'
assert radar.best_link(eci, "https://www.elcorteingles.es/search-nwx/1/?s=x", {"brand": "Versace", "name": "Eros", "conc": "EDP", "ml": 100}).endswith("eros-100-ml/")
assert extract(shop, 125, "https://www.perfumeriasavenida.com/products/good-girl") == (None, None, "sin-tamaño")
av = '<a href="/products/versace-eros-parfum-para-hombre">Eros Parfum</a><a href="/products/versace-eros-eau-de-parfum-para-hombre">Eros Eau de Parfum</a>'
assert radar.best_link(av, "https://www.perfumeriasavenida.com/search?q=x", {"brand": "Versace", "name": "Eros", "conc": "EDP", "ml": 100}).endswith("eros-eau-de-parfum-para-hombre")
print("OK: shopify y El Corte Inglés")

# 10c. Sephora por Constructor.io: el precio de la variante cuyo código está en la URL
cn = json.dumps({"response": {"results": [{"data": {"id": "P2266017", "variation_id": "335956", "price": {"salesPrice": 91}},
      "variations": [{"data": {"variation_id": "335956", "price": {"salesPrice": 91}}}, {"data": {"variation_id": "335957", "price": {"salesPrice": 100}}}]}]}})
assert radar.sephora_api_price(cn, "335957") == (100.0, None, "api") and radar.sephora_api_price(cn, "1") == (None, None, "sin-precio")
assert radar.SEPHORA_SKU.search("https://www.sephora.es/p/sauvage---eau-de-toilette-335957.html").group(1) == "335957"
assert not radar.SEPHORA_SKU.search("https://www.sephora.es/p/her---parfum-P10063533.html")
cn2 = json.dumps({"response": {"results": [{"data": {"variation_id": "1"}, "variations": [{"data": {"variation_id": "335957", "image_url": "http://media.sephora.eu/x/335957-media_swatch.jpg"}}]}]}})
assert radar.sephora_api_image(cn2, "335957") == "https://media.sephora.eu/x/335957-media_swatch.jpg?scaleWidth=750&scaleHeight=750&scaleMode=fit"
assert radar.SKIP_PATH.search("https://www.douglas.es/es/b/dior/sauvage/b0690850110")
idl = '<li class="productOffers-listItem row"><img class="productOffers-listItemOfferShopV2LogoImage nobor" alt="beautyshop.es - Tienda de Madrid"><a href="/relocator/relocate?price=48.40&amp;sid=1">x</a></li>'
assert radar.idealo_cheapest_shop(idl, 100, 48.4) == "beautyshop.es" and radar.idealo_cheapest_shop(idl, 100, 50) is None
print("OK: Sephora por Constructor")

# 11. Regresión: fichas reales guardadas de cada tienda (scraper/fixtures.py) siguen dando su precio
import gzip
FX = Path(__file__).parent / "fixtures"
if (FX / "expected.json").exists():
    for shop, e in json.loads((FX / "expected.json").read_text()).items():
        page = gzip.decompress((FX / (shop + ".html.gz")).read_bytes()).decode()
        got = extract(page, e["ml"], e["url"])
        assert abs(got[0] - e["precio"]) < 0.01 and got[2] == e["metodo"], (shop, got, e)
    print("OK: fichas reales de", len(json.loads((FX / "expected.json").read_text())), "tiendas")
