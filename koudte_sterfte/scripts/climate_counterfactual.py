"""
Wat doet de opwarming met de sterfte door kou en hitte in Nederland?

Zelfde vraag als Lomborg (2026, Risk Analysis) en countthecold.com, maar met de eigen
blootstelling-respons curve uit temp_mortality.py (De Bilt, CBS-sterfte per dag).

Methode (World Weather Attribution-protocol, zoals Barnes et al. 2026 en Lomborg 2026)
1. Wereldtemperatuur: NASA GISTEMP v4 (J-D), 4-jarig voortschrijdend gemiddelde.
   Opwarming per jaar = gladde GMST - gemiddelde 1880-1900.
2. Per kalendermaand: regressie van de maandtemperatuur De Bilt (Open-Meteo, 1950-2025)
   op de gladde GMST -> k_m = graden lokale opwarming per graad wereldwijde opwarming.
3. Tegenfeitelijke dagtemperatuur = werkelijke dagtemperatuur - k_m * opwarming(jaar).
4. Toe te schrijven sterfte (forward, Gasparrini & Leone 2014) met de werkelijke en de
   tegenfeitelijke temperatuur, zelfde coëfficiënten en zelfde MMT.
   Extra hitte = hitte(werkelijk) - hitte(zonder opwarming)
   Vermeden kou = kou(zonder opwarming) - kou(werkelijk)
5. 95%-interval uit 1000 trekkingen van de coëfficiënten (onzekerheid in k_m niet meegenomen).

Gebruik (vanuit de map koudte_sterfte)
    python scripts/climate_counterfactual.py --data data --out data/climate.json
"""
version = "20261217-001000"

import argparse
import json
import os
import sys
import urllib.request

import numpy as np
import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import temp_mortality as tm  # noqa: E402

CTC_URL = "https://countthecold.com/data/countries.json"
NL_ADULTS_2010 = 16574989 - 3928334  # CBS 37296ned, 2010: totale bevolking - jonger dan 20 jaar
GISS_URL = "https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv"
OM_OLD = ("https://archive-api.open-meteo.com/v1/archive?latitude=52.109271&longitude=5.1809676"
          "&start_date=1950-01-01&end_date=1994-10-31&daily=temperature_2m_mean&timezone=Europe%2FAmsterdam")


def fetch(url, path):
    if not os.path.exists(path):
        with urllib.request.urlopen(url, timeout=180) as r, open(path, "wb") as f:
            f.write(r.read())
    return path


def load_gmst(d):
    p = fetch(GISS_URL, os.path.join(d, "giss_gmst.csv"))
    g = pd.read_csv(p, skiprows=1, na_values="***")
    g = g[["Year", "J-D"]].dropna().rename(columns={"Year": "year", "J-D": "gmst"})
    g["gmst_s"] = g["gmst"].rolling(4, min_periods=4).mean()
    pre = g.loc[(g["year"] >= 1880) & (g["year"] <= 1900), "gmst"].mean()
    g["warming"] = g["gmst_s"] - pre
    return g


def load_temp_long(d, temp_recent):
    p = fetch(OM_OLD, os.path.join(d, "openmeteo_debilt_1950.json"))
    j = json.load(open(p))["daily"]
    old = pd.DataFrame({"date": pd.to_datetime(j["time"]), "tmean": j["temperature_2m_mean"]})
    t = pd.concat([old, temp_recent[["date", "tmean"]]]).drop_duplicates("date").sort_values("date")
    return t.dropna()


def local_scaling(tlong, gmst):
    m = tlong.assign(year=tlong["date"].dt.year, month=tlong["date"].dt.month)
    m = m[(m["year"] >= 1950) & (m["year"] <= 2025)]
    mm = m.groupby(["year", "month"])["tmean"].mean().reset_index().merge(gmst[["year", "gmst_s"]], on="year")
    out = {}
    for mo, g in mm.groupby("month"):
        X = np.column_stack([np.ones(len(g)), g["gmst_s"].values])
        b, *_ = np.linalg.lstsq(X, g["tmean"].values, rcond=None)
        out[int(mo)] = float(b[1])
    return out


def countthecold_nl(d):
    """Count the Cold (Lomborg 2026): 47 Nederlandse steden, volwassenen 20+.

    Omgerekend naar heel Nederland met het aantal volwassenen (CBS 2010) als factor.
    """
    p = fetch(CTC_URL, os.path.join(d, "countthecold_countries.json"))
    nl = [c for c in json.load(open(p))["countries"] if c["code"] == "NL"][0]
    f = NL_ADULTS_2010 / nl["adults"]
    mean = lambda v: float(np.mean(v))
    return {
        "cities": nl["cities"], "adults": nl["adults"], "scale": f,
        "years": list(range(2000, 2026)),
        "extra_heat": nl["extra_heat"]["median"], "avoided_cold": nl["avoided_cold"]["median"],
        "net_saved": nl["net_saved"]["median"],
        "mean_scaled": {"heat": mean(nl["heat_deaths_mean"]) * f, "cold": mean(nl["cold_deaths_mean"]) * f,
                        "extra_heat": mean(nl["extra_heat"]["median"]) * f,
                        "avoided_cold": mean(nl["avoided_cold"]["median"]) * f,
                        "net_saved": mean(nl["net_saved"]["median"]) * f},
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="data")
    ap.add_argument("--out", default="data/climate.json")
    a = ap.parse_args()

    temp = tm.load_temperature(a.data)
    gmst = load_gmst(a.data)
    k = local_scaling(load_temp_long(a.data, temp), gmst)
    print("k per maand:", {m: round(v, 2) for m, v in k.items()})

    # zelfde dagmodel als het hoofdmodel (1995-2025, 7 df/jaar)
    dd = tm.load_daily_deaths(a.data).merge(temp[["date", "tmean"]], on="date", how="inner")
    pre = temp[temp["date"] < dd["date"].min()].tail(21)[["date", "tmean"]]
    full = pd.concat([pre.assign(deaths=np.nan), dd]).sort_values("date").reset_index(drop=True)
    tk = np.percentile(dd["tmean"], [0, 10, 50, 90, 100])
    tk[0], tk[-1] = temp["tmean"].min() - 0.1, temp["tmean"].max() + 0.1
    lagk = np.exp(np.linspace(np.log(1), np.log(21), 5))[1:4]
    cb = tm.CrossBasis(tk, 21, lagk)
    covid = (full["date"] >= tm.COVID_START) & (full["date"] <= tm.COVID_END)
    fitmask = (~covid & full["deaths"].notna()).values
    beta, V, _, _ = tm.fit_dlnm(full, cb, 7, dow=True, fit_mask=fitmask)
    mmt, *_ = tm.mmt_and_curve(cb, beta, V, dd["tmean"].values)

    w = full["date"].dt.year.map(gmst.set_index("year")["warming"]).values
    dk = full["date"].dt.month.map(k).values
    shift = np.nan_to_num(w * dk)
    cf = full.copy()
    cf["tmean"] = full["tmean"] - shift
    # buiten het bereik van de curve: afkappen op de knopen-grenzen
    cf["tmean"] = cf["tmean"].clip(tk[0], tk[-1])

    sims = np.random.default_rng(20261217).multivariate_normal(beta, V, size=tm.NSIM)
    n = pd.Series(full["deaths"].fillna(0).values)
    fwd = n[::-1].rolling(22, min_periods=1).mean()[::-1].values
    res = {}
    for tag, df in (("werkelijk", full), ("zonder", cf)):
        x = df["tmean"].values
        D = cb.cum_design(x, mmt)
        an = (1 - np.exp(-(D @ beta))) * fwd
        an_s = (1 - np.exp(-(D @ sims.T))) * fwd[:, None]
        res[tag] = (an, an_s, x < mmt, x > mmt)

    keep = full["deaths"].notna().values & (full["date"].dt.year >= 2000).values
    years = full["date"].dt.year.values
    rows = []
    for y in range(2000, 2026):
        m = keep & (years == y)
        a_w, s_w, c_w, h_w = res["werkelijk"]
        a_z, s_z, c_z, h_z = res["zonder"]
        heat = a_w[m & h_w].sum() - a_z[m & h_z].sum()
        cold = a_z[m & c_z].sum() - a_w[m & c_w].sum()
        heat_s = s_w[m & h_w].sum(0) - s_z[m & h_z].sum(0)
        cold_s = s_z[m & c_z].sum(0) - s_w[m & c_w].sum(0)
        net_s = cold_s - heat_s
        r = {"year": y, "warming": round(float(gmst.set_index("year").loc[y, "warming"]), 2),
             "heat_actual": round(float(a_w[m & h_w].sum())), "heat_cf": round(float(a_z[m & h_z].sum())),
             "cold_actual": round(float(a_w[m & c_w].sum())), "cold_cf": round(float(a_z[m & c_z].sum())),
             "extra_heat": round(float(heat)), "avoided_cold": round(float(cold)), "net_saved": round(float(cold - heat)),
             "extra_heat_lo": round(float(np.percentile(heat_s, 2.5))), "extra_heat_hi": round(float(np.percentile(heat_s, 97.5))),
             "avoided_cold_lo": round(float(np.percentile(cold_s, 2.5))), "avoided_cold_hi": round(float(np.percentile(cold_s, 97.5))),
             "net_lo": round(float(np.percentile(net_s, 2.5))), "net_hi": round(float(np.percentile(net_s, 97.5)))}
        rows.append(r)
    df = pd.DataFrame(rows)
    out = {"version": version, "mmt": mmt, "k_month": k, "years": rows,
           "mean": {c: float(df[c].mean()) for c in ["extra_heat", "avoided_cold", "net_saved", "heat_actual", "cold_actual"]},
           "total": {c: int(df[c].sum()) for c in ["extra_heat", "avoided_cold", "net_saved"]},
           "net_positive_years": int((df["net_lo"] > 0).sum()),
           "countthecold": countthecold_nl(a.data)}
    json.dump(out, open(a.out, "w"), separators=(",", ":"))
    print(df[["year", "warming", "heat_actual", "cold_actual", "extra_heat", "avoided_cold", "net_saved", "net_lo", "net_hi"]].to_string(index=False))
    print("gemiddeld", {k2: round(v) for k2, v in out["mean"].items()}, "totaal", out["total"])


if __name__ == "__main__":
    main()
