"""Bouw artikel.html en (optioneel) rekenhulp.html uit results.json.

Gebruik
    python build_article.py results.json article_template.html artikel.html [rekenhulp_template.html rekenhulp.html]
"""
version = "20261217-014500"
import json, sys

res = json.load(open(sys.argv[1]))
d, fl = res["daily"], res["flu"]
data = {
    "mmt": d["mmt"], "pct": d["pct"], "pct_hot_days": 2.5, "total": d["total"], "extreme": d["extreme"],
    "curve": d["curve"], "bins": d["bins"], "years": d["years"], "rivm": d.get("rivm"),
    "flu": {"zonder": fl["zonder"]["total"], "met": fl["met"]["total"], "grid": fl["grid"]},
}
import os
clim = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "climate.json")
data["climate"] = json.load(open(clim)) if os.path.exists(clim) else None
html = open(sys.argv[2], encoding="utf-8").read().replace("/*__DATA__*/null", json.dumps(data, separators=(",", ":")))
open(sys.argv[3], "w", encoding="utf-8").write(html)
print("geschreven:", sys.argv[3])

if len(sys.argv) >= 6:
    base = round(res["flu"]["met"]["total"]["cold_per_year"])
    rh = open(sys.argv[4], encoding="utf-8").read().replace("/*__BASE__*/0", str(base))
    open(sys.argv[5], "w", encoding="utf-8").write(rh)
    print("geschreven:", sys.argv[5])
