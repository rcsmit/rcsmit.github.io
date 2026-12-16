"""Maak kopieren.html: het artikel als gewone opgemaakte tekst om in WordPress te plakken.

- Verdiepingsboxen worden citaatblokken (WordPress maakt daar een Citaat-blok van).
- Grafieken zijn afbeeldingen met een vaste URL in de online map.
- De rekenhulp is een link naar rekenhulp.html.
- Een knop kopieert het artikel als opgemaakte tekst naar het klembord.

Gebruik
    python make_copypaste.py artikel.html uitvoermap
"""
version = "20261217-001000"

import os
import re
import sys

from bs4 import BeautifulSoup, Comment
from playwright.sync_api import sync_playwright

SRC, OUT = os.path.abspath(sys.argv[1]), sys.argv[2]
BASE_URL = "https://rcsmit.github.io/koudte_sterfte/"
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 1000}, device_scale_factor=2)
    pg.goto("file://" + SRC)
    pg.wait_for_timeout(3000)
    for el_id, name in (("c-curve", "kou-hitte-curve.png"), ("c-years", "kou-hitte-per-jaar.png"),
                       ("c-clim", "kou-hitte-opwarming.png")):
        pg.locator("#" + el_id).screenshot(path=os.path.join(OUT, name))
    html = pg.locator("article").evaluate("e => e.outerHTML")
    b.close()

soup = BeautifulSoup(html, "html.parser")
art = soup.article
for c in art.find_all(string=lambda t: isinstance(t, Comment)):
    c.extract()
for s in art.find_all("script"):
    s.decompose()
title = art.find("h1").get_text(strip=True)
art.find(class_="kicker").decompose()
art.find("h1").decompose()

# Legal-link hoort bij de pagina, niet bij de tekst die naar WordPress gaat
for el in art.find_all(class_="legal"):
    el.decompose()
# links naar dashboard -> online map
for a in art.find_all("a", href=re.compile(r"^index\.html")):
    a["href"] = BASE_URL

# kerncijfers -> één alinea
big = art.find(class_="big")
parts = [f"<strong>{d.b.get_text()}</strong> {d.span.get_text()}" for d in big.find_all("div", recursive=False)]
big.replace_with(BeautifulSoup("<p>" + " · ".join(parts) + "</p>", "html.parser"))

# grafieken -> afbeeldingen
alt = {"c-curve": "Relatief sterfterisico per daggemiddelde temperatuur",
       "c-years": "Toe te schrijven sterfte door kou en hitte per jaar",
       "c-clim": "Effect van de opwarming: minder koudedoden en extra hittedoden per jaar"}
for el_id, name in (("c-curve", "kou-hitte-curve.png"), ("c-years", "kou-hitte-per-jaar.png"),
                    ("c-clim", "kou-hitte-opwarming.png")):
    div = art.find(id=el_id)
    div.replace_with(soup.new_tag("img", src=BASE_URL + name, alt=alt[el_id]))

# rekenhulp -> link
calc = art.find(id="calc")
calc.replace_with(BeautifulSoup(
    f'<p><strong><a href="{BASE_URL}rekenhulp.html">Probeer de rekenhulp: reken zelf met andere aannames →</a></strong></p>',
    "html.parser"))

# verdiepingsboxen -> citaatblok
for d in art.find_all("details"):
    s = d.find("summary")
    tag = s.find(class_="tag")
    if tag:
        tag.decompose()
    head = s.get_text(" ", strip=True)
    s.decompose()
    bq = soup.new_tag("blockquote")
    hp = soup.new_tag("p")
    st = soup.new_tag("strong")
    st.string = "Verdieping: " + head
    hp.append(st)
    bq.append(hp)
    for ch in list(d.children):
        if getattr(ch, "name", None) == "div":  # tabelwrapper
            for t in ch.find_all("table"):
                bq.append(t.extract())
        elif getattr(ch, "name", None):
            bq.append(ch.extract())
    d.replace_with(bq)

# figuur -> afbeelding + onderschrift als cursieve alinea
for f in art.find_all("figure"):
    img = f.find("img")
    cap = f.find("figcaption")
    new = [img.extract()]
    if cap:
        p = soup.new_tag("p")
        em = soup.new_tag("em")
        em.string = cap.get_text(" ", strip=True)
        p.append(em)
        new.append(p)
    for n in reversed(new):
        f.insert_after(n)
    f.decompose()

# tabellen: wrapper weg
for w in art.find_all(class_="tw"):
    w.unwrap()
# classes, ids, stijlen en lege spans weg
for el in art.find_all(True):
    for attr in ("class", "id", "style"):
        if el.has_attr(attr):
            del el[attr]
for sp in art.find_all("span"):
    sp.unwrap()
for dv in art.find_all("div"):
    dv.unwrap()

# teksten aanpassen aan de losse rekenhulp
body = "".join(str(c) for c in art.contents).strip()
for old, new in (("met een paar aannames die je hieronder zelf kunt aanpassen.",
                  "met een paar aannames die je in de rekenhulp zelf kunt aanpassen.")
                 ,):
    assert old in body, old
    body = body.replace(old, new)
body = re.sub(r"\n\s*\n+", "\n", body)

page = f"""<!DOCTYPE html>
<html lang="nl">
<head>
<!-- version = "{version}" -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Kopiëren naar WordPress · {title}</title>
<link rel="icon" type="image/x-icon" href="favicon.ico">
<style>
  body {{ font-family: Georgia, serif; font-size: 18px; line-height: 1.6; color: #1e2330; background: #fbfaf8; margin: 0; }}
  .bar {{ position: sticky; top: 0; background: #1e2330; color: #fff; padding: 12px 20px; font-family: 'Segoe UI', sans-serif; font-size: 15px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; z-index: 2; }}
  .bar button {{ font: inherit; font-weight: 700; background: #2563eb; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; cursor: pointer; }}
  .bar button.t {{ background: #374151; }}
  .bar span {{ opacity: .85; }}
  #artikel {{ max-width: 720px; margin: 0 auto; padding: 24px 20px 60px; }}
  #artikel img {{ max-width: 100%; height: auto; }}
  #artikel blockquote {{ border-left: 4px solid #2563eb; background: #f1f4fb; margin: 18px 0; padding: 8px 16px; }}
  #artikel table {{ border-collapse: collapse; width: 100%; font-size: .9em; }}
  #artikel th, #artikel td {{ border-bottom: 1px solid #e5e2dc; padding: 5px; text-align: left; }}
</style>
</head>
<body>
<div class="bar">
  <button id="b-title" class="t">1. Kopieer titel</button>
  <button id="b-copy">2. Kopieer artikel</button>
  <span id="msg">Plak de titel in het titelveld en het artikel in een leeg blok in WordPress.</span>
  <a href="https://rcsmit.github.io/legal/" target="_blank" style="margin-left:auto;color:#9ca3af;font-size:12px">Legal</a>
</div>
<div id="artikel">
{body}
</div>
<script>
const TITLE = {title!r};
const msg = document.getElementById('msg');
document.getElementById('b-title').addEventListener('click', async () => {{
  await navigator.clipboard.writeText(TITLE);
  msg.textContent = 'Titel gekopieerd. Plak hem in het titelveld.';
}});
document.getElementById('b-copy').addEventListener('click', async () => {{
  const el = document.getElementById('artikel');
  try {{
    await navigator.clipboard.write([new ClipboardItem({{
      'text/html': new Blob([el.innerHTML], {{type: 'text/html'}}),
      'text/plain': new Blob([el.innerText], {{type: 'text/plain'}})
    }})]);
    msg.textContent = 'Artikel gekopieerd. Plak het (Ctrl+V / Cmd+V) in een leeg blok in WordPress.';
  }} catch (e) {{
    const r = document.createRange(); r.selectNodeContents(el);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    document.execCommand('copy');
    msg.textContent = 'Artikel geselecteerd en gekopieerd. Plak het in WordPress.';
  }}
}});
</script>
</body>
</html>
"""
open(os.path.join(OUT, "kopieren.html"), "w", encoding="utf-8").write(page)
print("geschreven:", os.path.join(OUT, "kopieren.html"))
