version = "20261207-101136"
"""
Haalt historische dagelijkse PM2.5-AQI-data van aqicn.org op (zelfde bron als
https://aqicn.org/historical/) en bouwt daar index.html + CSV van.

Gebruik:
    python aqicn_chiangmai.py                      # Chiang Mai
    python aqicn_chiangmai.py --city bangkok       # andere stad (aqicn city-path)
    python aqicn_chiangmai.py --out docs

Bron: aqicn.org / World Air Quality Index project (data: Thailand PCD, aqmthai.com).
Het endpoint is het interne, niet-gedocumenteerde endpoint dat de website zelf
gebruikt; het officiele API (api.waqi.info) heeft een token nodig en levert
geen langjarige historie.
"""
import argparse, collections, csv, datetime as dt, io, json, os, ssl, sys, urllib.error, urllib.parse, urllib.request

SSE_URL = "https://att.waqi.info/api/attsse/{idx}/yd.json"
CITY_URL = "https://aqicn.org/historical/json?city-path={path}"
# Brandhaarden: NASA FIRMS, VIIRS S-NPP (375 m), standaardverwerking per jaar en land (geen sleutel nodig).
FIRMS_URL = "https://firms.modaps.eosdis.nasa.gov/data/country/viirs-snpp/{y}/viirs-snpp_{y}_Thailand.csv"
PROVINCES_URL = "https://raw.githubusercontent.com/apisit/thailand.json/master/thailand.json"


# ---------------------------------------------------------------- fetch
def http_get(url, timeout=90):
    ctx = None
    bundle = os.environ.get("SSL_CERT_FILE") or os.path.expanduser("~/.ccr/ca-bundle.crt")
    if os.path.exists(bundle) and os.environ.get("HTTPS_PROXY"):
        ctx = ssl.create_default_context(cafile=bundle)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (aqicn-historical-script)"})
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
        return r.read().decode("utf-8")


def resolve_city(path):
    info = json.loads(http_get(CITY_URL.format(path=urllib.parse.quote(path))))
    if info.get("status") != "ok":
        raise SystemExit(f"Stad niet gevonden: {info}")
    return info["idx"], info["name"]


# ---------------------------------------------------------------- decode
def decode(t):
    """Python-port van de compacte decoder van aqicn (historic-full.js, mi())."""
    n = 0; r = 0; o = 0; scale = 1.0; out = []; f = 0

    def c(k):
        return ord(t[k]) if k < len(t) else 0

    def isdig(k):
        return 48 <= c(k) <= 57

    def num():
        nonlocal f
        v = 0; sgn = 1
        if c(f + 1) == 45:
            sgn = -1; f += 1
        while isdig(f + 1):
            v = 10 * v + (c(f + 1) - 48); f += 1
        if c(f + 1) == 46:
            f += 1
        return sgn * v

    def push(delta, cnt):
        nonlocal n, r
        for _ in range(cnt or 1):
            n += 1; r += delta
            out.append((n, r * scale))

    while f < len(t):
        p = c(f)
        if f == 0 and p == 42:      # '*'  schaal = 1/x
            scale = 1.0 / num(); f += 1
        elif p == 36: n += 1        # '$'
        elif p == 37: n += 2        # '%'
        elif p == 39: n += 3        # "'"
        elif p == 47:               # '/'  schaal = x
            scale = float(num()); f += 1
        elif p == 33:               # '!'  absolute delta
            push(num(), o); o = 0
        elif p == 124:              # '|'  gat overslaan
            n += num() - 1
        elif 65 <= p <= 90:         # A-Z  delta 0..25
            push(p - 65, o); o = 0
        elif 97 <= p <= 122:        # a-z  delta -1..-26
            push(-(p - 97) - 1, o); o = 0
        elif 48 <= p <= 57:         # cijfers = herhaalteller
            o = 10 * o + p - 48
        else:
            raise ValueError(f"decode: ongeldig teken {t[f]!r} op {f}")
        f += 1
    return out


def parse_sse(text):
    for block in text.split("\n\n"):
        ev = data = None
        for line in block.split("\n"):
            if line.startswith("event:"): ev = line[6:].strip()
            elif line.startswith("data:"): data = line[5:].strip()
        if ev == "data" and data:
            yield json.loads(data)


def fetch_daily(idx, species="pm25"):
    """Geeft {date: AQI} terug. Nieuwste chunk wint bij overlap."""
    days = {}
    for m in parse_sse(http_get(SSE_URL.format(idx=idx))):
        msg = m.get("msg", {})
        ps = (msg.get("ps") or {}).get(species)
        if not ps:
            continue
        if ps[0] != "1":
            raise SystemExit(f"Onbekend dataformaat '{ps[0]}'")
        base = dt.date(1970, 1, 1) + dt.timedelta(hours=msg["st"])
        step = msg["dh"] / 24
        for n, v in decode(ps[1:]):
            day = base + dt.timedelta(days=n * step)
            days.setdefault(day, round(v, 1))
    return dict(sorted(days.items()))



# ---------------------------------------------------------------- brandhaarden
def http_bytes(url, timeout=180):
    ctx = None
    bundle = os.environ.get("SSL_CERT_FILE") or os.path.expanduser("~/.ccr/ca-bundle.crt")
    if os.path.exists(bundle) and os.environ.get("HTTPS_PROXY"):
        ctx = ssl.create_default_context(cafile=bundle)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (aqicn-historical-script)"})
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
        return r.read()


def province_rings(name, cache):
    path = os.path.join(cache, "thailand_provinces.json")
    if not os.path.exists(path):
        open(path, "wb").write(http_bytes(PROVINCES_URL))
    gj = json.load(open(path, encoding="utf-8"))
    for f in gj["features"]:
        if f["properties"]["name"].lower() == name.lower():
            g = f["geometry"]
            polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
            return [p[0] for p in polys]
    raise SystemExit(f"Provincie niet gevonden: {name}")


def inside(rings, x, y):
    for r in rings:
        c = False; j = len(r) - 1
        for i in range(len(r)):
            xi, yi = r[i]; xj, yj = r[j]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
                c = not c
            j = i
        if c:
            return True
    return False


def fetch_fires(province, years, cache):
    """{datum: aantal brandhaarden} binnen de provincie; lage-betrouwbaarheid ('l') en
    niet-vegetatiebranden (type != 0) uitgesloten. Alleen Thais grondgebied (landenbestand)."""
    os.makedirs(cache, exist_ok=True)
    rings = province_rings(province, cache)
    xs = [x for r in rings for x, _ in r]; ys = [y for r in rings for _, y in r]
    bb = (min(xs), min(ys), max(xs), max(ys))
    out = collections.Counter(); got = []
    for y in years:
        path = os.path.join(cache, f"viirs-snpp_{y}_Thailand.csv")
        if os.path.exists(path) and os.path.getsize(path) == 0:
            os.remove(path)
        if not os.path.exists(path):
            try:
                blob = http_bytes(FIRMS_URL.format(y=y))
                open(path, "wb").write(blob)
            except urllib.error.HTTPError as e:
                print(f"  brandhaarden {y}: niet beschikbaar (HTTP {e.code})"); continue
        n = 0
        with open(path, newline="", encoding="utf-8") as fh:
            for r in csv.DictReader(fh):
                if r.get("confidence") == "l" or r.get("type", "0") != "0":
                    continue
                lon = float(r["longitude"]); lat = float(r["latitude"])
                if bb[0] <= lon <= bb[2] and bb[1] <= lat <= bb[3] and inside(rings, lon, lat):
                    out[r["acq_date"]] += 1; n += 1
        got.append(y); print(f"  brandhaarden {y}: {n}")
    return dict(sorted(out.items())), got


# ---------------------------------------------------------------- QR-code
QR_TEXT = {
    "nl": ("QR-code", "Scan om deze pagina te openen"),
    "en": ("QR code", "Scan to open this page"),
}


def qr_block(url, lang):
    """Inline SVG-QR-code (OpenCV QRCodeEncoder, geen netwerk nodig); '' als niet beschikbaar."""
    if not url:
        return ""
    try:
        import cv2
        import numpy as np
        img = cv2.QRCodeEncoder.create().encode(url)
    except Exception as e:                      # opencv-contrib ontbreekt
        print(f"QR-code overgeslagen: {e}")
        return ""
    ys, xs = np.where(img < 128)
    grid = (img[ys.min():ys.max() + 1, xs.min():xs.max() + 1] < 128)
    n, q = grid.shape[0], 4                     # q = stille zone in modules
    path = []
    for y in range(n):
        x = 0
        while x < n:
            if grid[y, x]:
                x0 = x
                while x < n and grid[y, x]:
                    x += 1
                path.append(f"M{x0 + q} {y + q}h{x - x0}v1h-{x - x0}z")
            else:
                x += 1
    size = n + 2 * q
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="QR code" '
           f'shape-rendering="crispEdges"><rect width="{size}" height="{size}" fill="#ffffff"/>'
           f'<path fill="#1d2433" d="{"".join(path)}"/></svg>')
    title, scan = QR_TEXT.get(lang, QR_TEXT["en"])
    return (f'<section id="qr"><div class="qrbox">{svg}<div><h2>{title}</h2><p>{scan}</p>'
            f'<p><a href="{url}">{url}</a></p></div></div></section>')

# ---------------------------------------------------------------- output
def write_csv(days, path):
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["date", "aqi_pm25"])
        for d, v in days.items():
            w.writerow([d.isoformat(), int(v) if float(v).is_integer() else v])


def build_html(days, name, idx, template_path, out_path, fires=None, fire_years=None, province=None, url=None, lang="nl"):
    tpl = open(template_path, encoding="utf-8").read()
    payload = {
        "city": name, "idx": idx,
        "generated": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "days": {d.isoformat(): (int(v) if float(v).is_integer() else v) for d, v in days.items()},
        "fires": fires or {}, "fireYears": fire_years or [], "province": province or "",
    }
    html = (tpl.replace("__VERSION__", version)
               .replace("__QR_BLOCK__", qr_block(url, lang))
               .replace("__CITY__", name)
               .replace("__DATA__", json.dumps(payload, separators=(",", ":"))))
    open(out_path, "w", encoding="utf-8").write(html)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--city", default="chiang-mai", help="aqicn city-path, bv. chiang-mai")
    ap.add_argument("--out", default=".", help="uitvoermap")
    ap.add_argument("--province", default=None, help="provincienaam voor brandhaarden (standaard Chiang Mai bij chiang-mai)")
    ap.add_argument("--no-fires", action="store_true", help="brandhaarden overslaan")
    ap.add_argument("--cache", default="cache", help="map voor gedownloade FIRMS-bestanden")
    ap.add_argument("--lang", choices=["nl", "en"], default="nl", help="taal van de pagina (template.html of template_en.html)")
    ap.add_argument("--template", default=None)
    ap.add_argument("--url", default=None, help="publieke URL van de pagina (voor de QR-code); standaard smokyseason-URL bij chiang-mai")
    a = ap.parse_args()
    if not a.template:
        a.template = os.path.join(os.path.dirname(os.path.abspath(__file__)), "template.html" if a.lang == "nl" else "template_en.html")
    os.makedirs(a.out, exist_ok=True)
    idx, name = resolve_city(a.city)
    days = fetch_daily(idx)
    if not days:
        raise SystemExit("Geen data ontvangen.")
    slug = a.city.replace("/", "_")
    csv_path = os.path.join(a.out, f"{slug}_pm25_aqi_daily.csv")
    write_csv(days, csv_path)
    fires, fire_years, province = {}, [], a.province or ("Chiang Mai" if a.city == "chiang-mai" else None)
    if province and not a.no_fires:
        yrs = range(next(iter(days)).year, dt.date.today().year + 1)
        print(f"Brandhaarden {province} (NASA FIRMS VIIRS S-NPP):")
        fires, fire_years = fetch_fires(province, yrs, os.path.join(a.out, a.cache))
        if fire_years:   # alleen volledige jaren tonen
            fire_years = [y for y in fire_years if y < dt.date.today().year]
    build_html(days, name, idx, a.template, os.path.join(a.out, "index.html"), fires, fire_years, province,
               url=a.url or ("https://rcsmit.github.io/smokyseason/" if a.city == "chiang-mai" else None), lang=a.lang)
    first, last = next(iter(days)), list(days)[-1]
    print(f"{name} (station {idx}): {len(days)} dagen, {first} t/m {last}")
    print(f"-> {csv_path}\n-> {os.path.join(a.out, 'index.html')}")


if __name__ == "__main__":
    main()
