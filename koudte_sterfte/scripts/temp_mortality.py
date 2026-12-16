"""
Toe te schrijven sterfte door koude en hitte in Nederland.

Bronnen
- Temperatuur: Open-Meteo Historical Weather API, daggemiddelde temperature_2m_mean,
  De Bilt (52.109271, 5.1809676), Europe/Amsterdam — zelfde bron als rcsmit.github.io/weather
- Sterfte per dag: CBS StatLine 70703ned (1995-2025, totaal mannen en vrouwen)
- Sterfte per week: CBS StatLine 70895ned (per leeftijdsgroep, t/m laatste week)
- Griep: WHO FluNet, positieve influenzamonsters Nederland per week (vanaf okt 1996)

Methode
- Quasi-Poisson tijdreeksmodel met een distributed lag non-linear model (DLNM, Gasparrini).
- Dagmodel: natural spline temperatuur (knopen P10/P50/P90), lag 0-21 dagen
  (natural spline, 3 knopen log-verdeeld), natural spline tijd 7 df/jaar, dag van de week.
- Weekmodel: idem met weektemperatuur, lag 0-3 weken (vrij), tijd 7 df/jaar.
- Covid-periode (1 mrt 2020 - 30 jun 2022) niet gebruikt voor het schatten.
- Griepcorrectie (1997-2025): per seizoen geschaalde griepactiviteit F (0-1), 14-daags
  gemiddelde, met een eigen coëfficiënt per seizoen (F x seizoen).
- MMT = minimum van de cumulatieve blootstelling-respons curve (P1-P99).
- Toe te schrijven sterfte: forward perspective (Gasparrini & Leone 2014),
  koude = dagen < MMT, hitte = dagen > MMT; 95% eCI via 1000 Monte-Carlo trekkingen.

Gebruik
    python temp_mortality.py --data ./data --out results.json --template template.html --html index.html
"""
version = "20261217-014500"

import argparse
import json
import os
import time
import urllib.request

import numpy as np
import pandas as pd
import patsy
import statsmodels.api as sm

LAT, LON = 52.109271, 5.1809676
COVID_START, COVID_END = pd.Timestamp("2020-03-01"), pd.Timestamp("2022-06-30")
RNG = np.random.default_rng(20261215)
NSIM = 1000


# ----------------------------------------------------------------- data
def get_json(url, path):
    if not os.path.exists(path):
        with urllib.request.urlopen(url, timeout=180) as r:
            data = r.read()
        with open(path, "wb") as f:
            f.write(data)
        time.sleep(1)
    with open(path) as f:
        return json.load(f)


def load_temperature(d):
    url = ("https://archive-api.open-meteo.com/v1/archive"
           f"?latitude={LAT}&longitude={LON}&start_date=1994-11-01&end_date=2026-12-10"
           "&daily=temperature_2m_mean,temperature_2m_max,temperature_2m_min"
           "&timezone=Europe%2FAmsterdam")
    j = get_json(url, os.path.join(d, "openmeteo_debilt.json"))["daily"]
    t = pd.DataFrame({"date": pd.to_datetime(j["time"]), "tmean": j["temperature_2m_mean"],
                      "tmax": j["temperature_2m_max"], "tmin": j["temperature_2m_min"]})
    return t.dropna(subset=["tmean"])


def load_daily_deaths(d):
    p = os.path.join(d, "cbs_daily_deaths.csv")
    if not os.path.exists(p):
        rows = {}
        for y in range(1995, 2026):
            url = ("https://opendata.cbs.nl/ODataApi/odata/70703ned/TypedDataSet"
                   f"?$filter=substringof('{y}',Perioden)&$select=Perioden,MannenEnVrouwen_4")
            for r in get_json(url, os.path.join(d, f"daily_{y}.json"))["value"]:
                k = r["Perioden"]
                if k.isdigit() and len(k) == 8:
                    rows[f"{k[:4]}-{k[4:6]}-{k[6:]}"] = r["MannenEnVrouwen_4"]
        pd.DataFrame({"date": list(rows), "deaths": list(rows.values())}).to_csv(p, index=False)
    df = pd.read_csv(p, parse_dates=["date"])
    return df.sort_values("date").reset_index(drop=True)


def load_flu(d):
    """WHO FluNet Nederland: positieve influenzamonsters per ISO-week (alle bronnen).

    Testvolume verandert sterk over de tijd (na 2020 veel meer tests). Daarom wordt elk
    griepseizoen (juli-juni) geschaald naar zijn eigen piek: F = positieven / max(seizoen).
    F geeft het tijdsverloop; het model schat per seizoen de grootte van het effect.
    """
    p = os.path.join(d, "flu", "flunet_nld.csv")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p):
        url = ("https://xmart-api-public.who.int/FLUMART/VIW_FNT?$format=csv"
               "&$filter=COUNTRY_CODE%20eq%20'NLD'")
        with urllib.request.urlopen(url, timeout=180) as r, open(p, "wb") as f:
            f.write(r.read())
    f = pd.read_csv(p, low_memory=False)
    f["monday"] = pd.to_datetime(f["ISO_WEEKSTARTDATE"])
    w = f.groupby("monday")["INF_ALL"].sum(min_count=1).rename("pos").reset_index()
    allw = pd.DataFrame({"monday": pd.date_range(w["monday"].min(), w["monday"].max(), freq="7D")})
    w = allw.merge(w, on="monday", how="left").fillna({"pos": 0.0})
    w["season"] = np.where(w["monday"].dt.month >= 7, w["monday"].dt.year, w["monday"].dt.year - 1)
    mx = w.groupby("season")["pos"].transform("max")
    w["F"] = np.where(mx > 0, w["pos"] / mx, 0.0)
    return w


def flu_daily(dates, fw):
    """F per dag (van de ISO-week), dan voortschrijdend gemiddelde over dag t-13..t."""
    df = pd.DataFrame({"date": pd.to_datetime(dates)})
    df["monday"] = df["date"] - pd.to_timedelta(df["date"].dt.weekday, unit="D")
    df = df.merge(fw[["monday", "F"]], on="monday", how="left")
    df["F14"] = df["F"].rolling(14, min_periods=14).mean()
    df["season"] = np.where(df["date"].dt.month >= 7, df["date"].dt.year, df["date"].dt.year - 1)
    return df


AGES = {"10000": "Totaal", "41700": "0-65", "53950": "65-80", "21700": "80+"}


def cbs_key_for_date(dt):
    """CBS 70895ned weekcode voor een datum (weken gesplitst op jaargrens)."""
    iy, iw, _ = dt.isocalendar()
    y = dt.year
    if iy == y:
        return f"{y}W1{iw:02d}"
    if iy < y:
        return f"{y}X000"
    return f"{y}W153"


def load_weekly_deaths(d):
    out = []
    for key, name in AGES.items():
        url = ("https://opendata.cbs.nl/ODataApi/odata/70895ned/TypedDataSet"
               f"?$filter=Geslacht%20eq%20'T001038'%20and%20LeeftijdOp31December%20eq%20'{key}'"
               "&$select=LeeftijdOp31December,Perioden,Overledenen_1")
        v = get_json(url, os.path.join(d, f"cbs_{key}.json"))["value"]
        df = pd.DataFrame(v)
        df["age"] = name
        out.append(df)
    w = pd.concat(out)
    w = w[w["Perioden"].str[:4].astype(int) >= 1995]
    return w.rename(columns={"Overledenen_1": "deaths"})


def weekly_iso(wk, temp):
    """Tel CBS-perioden op tot ISO-weken (ma-zo) en koppel weektemperatuur.

    CBS splitst weken op de jaargrens (week 0, week 1 of 53 met minder dagen).
    Alleen ISO-weken waarvan alle 7 dagen in de CBS-data zitten blijven over.
    """
    days = pd.DataFrame({"date": pd.date_range("1995-01-02", "2026-12-31")})
    days["Perioden"] = days["date"].map(cbs_key_for_date)
    iso = days["date"].dt.isocalendar()
    days["iso"] = iso["year"].astype(str) + "-W" + iso["week"].astype(str).str.zfill(2)
    days["monday"] = days["date"] - pd.to_timedelta(days["date"].dt.weekday, unit="D")
    out = []
    for age, g in wk.groupby("age"):
        have = set(g.loc[g["deaths"].notna(), "Perioden"])
        dd = days.copy()
        dd["ok"] = dd["Perioden"].isin(have)
        complete = dd.groupby("monday")["ok"].sum()
        complete = complete[complete == 7].index
        per = dd[dd["monday"].isin(complete)].drop_duplicates(["Perioden", "monday"])[["Perioden", "monday", "iso"]]
        m = g.merge(per, on="Perioden", how="inner")
        m = m.groupby(["monday", "iso"], as_index=False)["deaths"].sum()
        m["age"] = age
        out.append(m)
    w = pd.concat(out)
    t = temp.copy()
    t["monday"] = t["date"] - pd.to_timedelta(t["date"].dt.weekday, unit="D")
    tw = t.groupby("monday").agg(tmean=("tmean", "mean"), n=("tmean", "size")).reset_index()
    tw = tw[tw["n"] == 7]
    w = w.merge(tw[["monday", "tmean"]], on="monday", how="inner")
    return w.sort_values(["age", "monday"]).reset_index(drop=True)


# ----------------------------------------------------------------- splines
def ns_basis(x, knots, intercept=False):
    """Natural cubic spline basis (ESL 5.4) met knopen incl. grenzen."""
    x = np.asarray(x, float)
    k = np.asarray(knots, float)
    lo, hi = k[0], k[-1]
    xs = (x - lo) / (hi - lo)
    ks = (k - lo) / (hi - lo)
    K = len(ks)

    def dk(j):
        return (np.clip(xs - ks[j], 0, None) ** 3 - np.clip(xs - ks[-1], 0, None) ** 3) / (ks[-1] - ks[j])

    cols = [xs]
    dK1 = dk(K - 2)
    for j in range(K - 2):
        cols.append(dk(j) - dK1)
    B = np.column_stack(cols)
    if intercept:
        B = np.column_stack([np.ones_like(xs), B])
    return B


class CrossBasis:
    def __init__(self, temp_knots, lag_max, lag_knots=None):
        self.tk = temp_knots
        self.L = lag_max
        self.lags = np.arange(lag_max + 1)
        if lag_knots is None:
            self.Bl = np.eye(lag_max + 1)
        else:
            self.Bl = ns_basis(self.lags, [0, *lag_knots, lag_max], intercept=True)
        self.nl = self.Bl.shape[1]
        self.nt = ns_basis([0.0], temp_knots).shape[1]

    def bt(self, x):
        return ns_basis(x, self.tk)

    def matrix(self, x):
        """Cross-basis voor reeks x (NaN voor eerste L waarnemingen)."""
        x = np.asarray(x, float)
        n = len(x)
        Bt = self.bt(x)
        lagged = np.full((n, self.L + 1, self.nt), np.nan)
        for l in self.lags:
            lagged[l:, l, :] = Bt[: n - l]
        # cb[t, i*nl + j] = sum_l Bt_i(x_{t-l}) Bl_j(l)
        cb = np.einsum("tli,lj->tij", lagged, self.Bl).reshape(n, self.nt * self.nl)
        return cb

    def cum_design(self, x, ref):
        """Ontwerp voor cumulatieve log-RR van x t.o.v. ref over alle lags."""
        d = self.bt(x) - self.bt([ref])
        s = self.Bl.sum(axis=0)
        return np.einsum("ti,j->tij", d, s).reshape(len(d), -1)

    def lag_design(self, x, ref):
        d = (self.bt([x]) - self.bt([ref]))[0]
        return np.einsum("i,lj->lij", d, self.Bl).reshape(self.L + 1, -1)


# ----------------------------------------------------------------- model
def fit_dlnm(df, cb, df_per_year, dow=True, fit_mask=None, extra=None, return_extra=False):
    X_cb = cb.matrix(df["tmean"].values)
    ok = ~np.isnan(X_cb).any(axis=1)
    if fit_mask is not None:
        ok &= fit_mask
    if extra is not None:
        ok &= ~np.isnan(extra).any(axis=1)
    sub = df[ok].copy()
    t = (sub["date"] - sub["date"].min()).dt.days.values.astype(float)
    years = (sub["date"].max() - sub["date"].min()).days / 365.25
    ts = patsy.dmatrix(f"cr(t, df={int(round(df_per_year * years))}, constraints='center') - 1",
                       {"t": t}, return_type="dataframe").values
    parts = [np.ones((len(sub), 1)), X_cb[ok], ts]
    if dow:
        parts.append(pd.get_dummies(sub["date"].dt.weekday, drop_first=True).values.astype(float))
    keep_extra = None
    if extra is not None:
        ex = extra[ok]
        keep_extra = np.abs(ex).sum(axis=0) > 0
        parts.append(ex[:, keep_extra])
    X = np.column_stack(parts)
    res = sm.GLM(sub["deaths"].values, X, family=sm.families.Poisson()).fit(scale="X2")
    ncb = X_cb.shape[1]
    beta = res.params[1:1 + ncb]
    V = res.cov_params()[1:1 + ncb, 1:1 + ncb]
    if return_extra:
        nex = int(keep_extra.sum())
        g = res.params[-nex:]
        gV = res.cov_params()[-nex:, -nex:]
        return beta, V, res.scale, X_cb, keep_extra, g, gV
    return beta, V, res.scale, X_cb


def mmt_and_curve(cb, beta, V, tvals):
    p1, p99 = np.percentile(tvals, [1, 99])
    grid = np.round(np.arange(np.floor(tvals.min()), np.ceil(tvals.max()) + 0.01, 0.1), 1)
    D = cb.cum_design(grid, 0.0)
    lr = D @ beta
    inr = (grid >= p1) & (grid <= p99)
    mmt = float(grid[inr][np.argmin(lr[inr])])
    D = cb.cum_design(grid, mmt)
    lr = D @ beta
    se = np.sqrt(np.einsum("ij,jk,ik->i", D, V, D))
    return mmt, grid, lr, se


def attributable(df, cb, beta, V, mmt):
    """Forward AN per waarneming (Gasparrini & Leone 2014), met MC-simulaties.

    AN_t = AF_cum(x_t) * gemiddelde sterfte over t..t+L
    """
    x = df["tmean"].values
    n = pd.Series(df["deaths"].values.astype(float))
    L = cb.L
    fwd = n[::-1].rolling(L + 1, min_periods=1).mean()[::-1].values
    D = cb.cum_design(x, mmt)
    sims = RNG.multivariate_normal(beta, V, size=NSIM)
    an = (1 - np.exp(-(D @ beta))) * fwd
    an_sim = (1 - np.exp(-(D @ sims.T))) * fwd[:, None]
    return an, an_sim, x < mmt, x > mmt


def summarise(df, an, an_sim, cold, heat, groupcol):
    out = []
    for g, idx in df.groupby(groupcol).indices.items():
        idx = np.asarray(idx)
        tot = df["deaths"].values[idx].sum()
        r = {"key": int(g) if str(g).isdigit() else str(g), "deaths": float(tot)}
        for name, m in (("cold", cold), ("heat", heat)):
            ii = idx[m[idx]]
            v = an[ii].sum()
            vs = an_sim[ii].sum(axis=0)
            lo, hi = np.percentile(vs, [2.5, 97.5])
            r[name] = round(float(v), 1)
            r[name + "_lo"] = round(float(lo), 1)
            r[name + "_hi"] = round(float(hi), 1)
        out.append(r)
    return out


def total_summary(df, an, an_sim, cold, heat, years_n):
    tot = df["deaths"].sum()
    r = {"deaths": float(tot), "years": years_n}
    for name, m in (("cold", cold), ("heat", heat)):
        v = an[m].sum()
        vs = an_sim[m].sum(axis=0)
        lo, hi = np.percentile(vs, [2.5, 97.5])
        r[name] = float(v)
        r[name + "_lo"], r[name + "_hi"] = float(lo), float(hi)
        r[name + "_af"] = float(v / tot * 100)
        r[name + "_af_lo"], r[name + "_af_hi"] = float(lo / tot * 100), float(hi / tot * 100)
        r[name + "_per_year"] = float(v / years_n)
        r[name + "_per_year_lo"], r[name + "_per_year_hi"] = float(lo / years_n), float(hi / years_n)
    return r


# ----------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="./data")
    ap.add_argument("--out", default="results.json")
    ap.add_argument("--template", default="template.html")
    ap.add_argument("--html", default="index.html")
    a = ap.parse_args()
    os.makedirs(a.data, exist_ok=True)

    temp = load_temperature(a.data)
    results = {"version": version, "meta": {}}

    # ---------------- dagmodel totaal 1995-2025
    dd = load_daily_deaths(a.data).merge(temp[["date", "tmean"]], on="date", how="inner")
    # temperatuur van 21 dagen ervoor nodig: voeg dagen voor 1995 toe zonder sterfte
    pre = temp[(temp["date"] < dd["date"].min())].tail(21)[["date", "tmean"]]
    full = pd.concat([pre.assign(deaths=np.nan), dd]).sort_values("date").reset_index(drop=True)
    tk = np.percentile(dd["tmean"], [0, 10, 50, 90, 100])
    tk[0], tk[-1] = temp["tmean"].min() - 0.1, temp["tmean"].max() + 0.1
    lagk = np.exp(np.linspace(np.log(1), np.log(21), 5))[1:4]  # 3 knopen log-verdeeld
    cbd = CrossBasis(tk, 21, lagk)
    covid = (full["date"] >= COVID_START) & (full["date"] <= COVID_END)
    fitmask = (~covid & full["deaths"].notna()).values
    sens = {}
    for dfy in (4, 7, 10):
        beta, V, scale, _ = fit_dlnm(full, cbd, dfy, dow=True, fit_mask=fitmask)
        if dfy == 7:
            main_fit = (beta, V, scale)
        mmt_s, *_ = mmt_and_curve(cbd, beta, V, dd["tmean"].values)
        obs = full[full["deaths"].notna()].reset_index(drop=True)
        an, an_sim, cold, heat = attributable(full.fillna({"deaths": 0}), cbd, beta, V, mmt_s)
        keep = full["deaths"].notna().values
        ts_ = total_summary(obs, an[keep], an_sim[keep], cold[keep], heat[keep], 31)
        sens[dfy] = {"mmt": mmt_s, "cold_per_year": ts_["cold_per_year"], "heat_per_year": ts_["heat_per_year"],
                     "cold_af": ts_["cold_af"], "heat_af": ts_["heat_af"]}
        print("df/jaar", dfy, sens[dfy])
    beta, V, scale = main_fit
    mmt, grid, lr, se = mmt_and_curve(cbd, beta, V, dd["tmean"].values)
    an, an_sim, cold, heat = attributable(full.fillna({"deaths": 0}), cbd, beta, V, mmt)
    keep = full["deaths"].notna().values
    obs = full[keep].reset_index(drop=True)
    an_k, an_sim_k, cold_k, heat_k = an[keep], an_sim[keep], cold[keep], heat[keep]
    obs["year"] = obs["date"].dt.year
    p = np.percentile(dd["tmean"], [1, 2.5, 50, 97.5, 99])
    lag_cold = cbd.lag_design(p[0], mmt)
    lag_heat = cbd.lag_design(p[4], mmt)
    # extreem (< P2.5 / > P97.5) vs matig
    ext_cold = cold_k & (obs["tmean"].values < p[1])
    ext_heat = heat_k & (obs["tmean"].values > p[3])
    def part(m):
        return float(an_k[m].sum() / 31)
    # per maand van het jaar
    obs["month"] = obs["date"].dt.month
    month = []
    for mth, idx in obs.groupby("month").indices.items():
        month.append({"month": int(mth), "cold": float(an_k[idx][cold_k[idx]].sum() / 31),
                      "heat": float(an_k[idx][heat_k[idx]].sum() / 31)})
    # per 1 graad temperatuurbin: aantal dagen en AN
    obs["tbin"] = np.floor(obs["tmean"]).astype(int)
    bins = []
    for b, idx in obs.groupby("tbin").indices.items():
        bins.append({"t": int(b), "days": int(len(idx)), "an": float(an_k[idx].sum() / 31)})
    # dagreeks per jaar voor zomer 2003/2006/2019/2020/2022 hittegolven: sla volledige reeks op compact
    daily_series = {
        "date": obs["date"].dt.strftime("%Y-%m-%d").tolist(),
        "deaths": obs["deaths"].astype(int).tolist(),
        "tmean": obs["tmean"].round(1).tolist(),
        "an": np.round(an_k, 2).tolist(),
    }
    T_ = total_summary(obs, an_k, an_sim_k, cold_k, heat_k, 31)
    results["daily"] = {
        "period": "1995-2025",
        "mmt": mmt,
        "mmt_pct": float((dd["tmean"] < mmt).mean() * 100),
        "pct": {"p1": p[0], "p2_5": p[1], "p50": p[2], "p97_5": p[3], "p99": p[4]},
        "knots": tk.tolist(),
        "dispersion": float(scale),
        "curve": {"t": grid.tolist(), "rr": np.exp(lr).round(4).tolist(),
                  "lo": np.exp(lr - 1.96 * se).round(4).tolist(), "hi": np.exp(lr + 1.96 * se).round(4).tolist()},
        "lag_cold": {"t": round(float(p[0]), 1), "lag": list(range(22)),
                     "rr": np.exp(lag_cold @ beta).round(4).tolist(),
                     "lo": np.exp(lag_cold @ beta - 1.96 * np.sqrt(np.einsum("ij,jk,ik->i", lag_cold, V, lag_cold))).round(4).tolist(),
                     "hi": np.exp(lag_cold @ beta + 1.96 * np.sqrt(np.einsum("ij,jk,ik->i", lag_cold, V, lag_cold))).round(4).tolist()},
        "lag_heat": {"t": round(float(p[4]), 1), "lag": list(range(22)),
                     "rr": np.exp(lag_heat @ beta).round(4).tolist(),
                     "lo": np.exp(lag_heat @ beta - 1.96 * np.sqrt(np.einsum("ij,jk,ik->i", lag_heat, V, lag_heat))).round(4).tolist(),
                     "hi": np.exp(lag_heat @ beta + 1.96 * np.sqrt(np.einsum("ij,jk,ik->i", lag_heat, V, lag_heat))).round(4).tolist()},
        "total": T_,
        "extreme": {"cold_extreme": part(ext_cold), "cold_moderate": part(cold_k & ~ext_cold),
                    "heat_extreme": part(ext_heat), "heat_moderate": part(heat_k & ~ext_heat)},
        "years": summarise(obs, an_k, an_sim_k, cold_k, heat_k, "year"),
        "months": month,
        "bins": bins,
        "sensitivity": sens,
        "series": daily_series,
    }
    print("DAG mmt", mmt, results["daily"]["total"])

    # ---------------- vergelijking met RIVM-rapport 2026-0005 (curve 2010-2019, bevolking 2021)
    d2021 = float(dd.loc[dd["date"].dt.year == 2021, "deaths"].sum())
    fit_rows = keep & fitmask
    tot_fit = obs.loc[fitmask[keep], "deaths"].sum()
    af_c = an_k[cold_k & fitmask[keep]].sum() / tot_fit
    af_h = an_k[heat_k & fitmask[keep]].sum() / tot_fit
    rivm = {"deaths_2021": d2021, "deaths_mean": float(dd["deaths"].sum() / 31),
            "ref": {"cold": 7500, "heat": 860, "source": "RIVM-rapport 2026-0005"},
            "rows": [{"key": "hoofd", "mmt": mmt, "af_cold": af_c * 100, "af_heat": af_h * 100,
                      "cold": T_["cold_per_year"], "heat": T_["heat_per_year"]},
                     {"key": "hoofd_2021", "mmt": mmt, "af_cold": af_c * 100, "af_heat": af_h * 100,
                      "cold": af_c * d2021, "heat": af_h * d2021}]}
    sub = dd[(dd["date"].dt.year >= 2010) & (dd["date"].dt.year <= 2019)]
    tk2 = np.percentile(sub["tmean"], [0, 10, 50, 90, 100])
    tk2[0], tk2[-1] = tk[0], tk[-1]
    cb2 = CrossBasis(tk2, 21, lagk)
    yy = full["date"].dt.year
    fm2 = (fitmask & (yy >= 2010).values & (yy <= 2019).values)
    b2, V2, _, _ = fit_dlnm(full, cb2, 7, dow=True, fit_mask=fm2)
    mmt2, *_ = mmt_and_curve(cb2, b2, V2, sub["tmean"].values)
    a2, _, c2, h2 = attributable(full.fillna({"deaths": 0}), cb2, b2, V2, mmt2)
    tot2 = full.loc[fm2, "deaths"].sum()
    afc2, afh2 = a2[fm2 & c2].sum() / tot2, a2[fm2 & h2].sum() / tot2
    rivm["rows"] += [{"key": "p2010", "mmt": mmt2, "af_cold": afc2 * 100, "af_heat": afh2 * 100,
                      "cold": afc2 * tot2 / 10, "heat": afh2 * tot2 / 10},
                     {"key": "p2010_2021", "mmt": mmt2, "af_cold": afc2 * 100, "af_heat": afh2 * 100,
                      "cold": afc2 * d2021, "heat": afh2 * d2021}]
    results["daily"]["rivm"] = rivm
    print("RIVM-vergelijking", [(r["key"], round(r["cold"]), round(r["heat"])) for r in rivm["rows"]])

    # ---------------- griepcorrectie (dagmodel, 1997-2025)
    fw = load_flu(a.data)
    fd = flu_daily(full["date"], fw)
    seasons = sorted(fd["season"].unique())
    Fx = np.column_stack([np.where(fd["season"].values == sn, fd["F14"].values, 0.0) for sn in seasons])
    Fx[np.isnan(fd["F14"].values)] = np.nan
    per = (full["date"] >= pd.Timestamp("1997-01-01")).values
    fm = fitmask & per
    out_flu = {"period": "1997-2025"}
    keepd = keep & per
    obs_f = full[keepd].reset_index(drop=True)
    obs_f["year"] = obs_f["date"].dt.year
    nyr = obs_f["year"].nunique()
    for tag, extra in (("zonder", None), ("met", Fx)):
        if extra is None:
            b_, V_, sc_, _ = fit_dlnm(full, cbd, 7, dow=True, fit_mask=fm)
        else:
            b_, V_, sc_, _, kept, g, gV = fit_dlnm(full, cbd, 7, dow=True, fit_mask=fm, extra=extra, return_extra=True)
        mmt_f, grid_f, lr_f, se_f = mmt_and_curve(cbd, b_, V_, dd["tmean"].values)
        an_f, an_sim_f, cold_f, heat_f = attributable(full.fillna({"deaths": 0}), cbd, b_, V_, mmt_f)
        out_flu[tag] = {
            "mmt": mmt_f, "dispersion": float(sc_),
            "curve": {"t": grid_f.tolist(), "rr": np.exp(lr_f).round(4).tolist(),
                      "lo": np.exp(lr_f - 1.96 * se_f).round(4).tolist(), "hi": np.exp(lr_f + 1.96 * se_f).round(4).tolist()},
            "total": total_summary(obs_f, an_f[keepd], an_sim_f[keepd], cold_f[keepd], heat_f[keepd], nyr),
            "years": summarise(obs_f, an_f[keepd], an_sim_f[keepd], cold_f[keepd], heat_f[keepd], "year"),
        }
        print("GRIEP", tag, mmt_f, {k: round(v) for k, v in out_flu[tag]["total"].items() if "per_year" in k})
        if extra is not None:
            ks = [sn for sn, k in zip(seasons, kept) if k]
            # griep-toe te schrijven sterfte per seizoen: n_t * (1 - exp(-g_s F_t))
            nd = full["deaths"].values
            lin = np.zeros(len(full))
            for j, sn in enumerate(ks):
                m = (fd["season"].values == sn)
                lin[m] = g[j] * np.nan_to_num(fd["F14"].values[m])
            af = 1 - np.exp(-lin)
            flu_an = pd.DataFrame({"season": fd["season"].values, "an": np.nan_to_num(af * nd), "ok": keepd})
            flu_an = flu_an[flu_an["ok"]].groupby("season")["an"].sum()
            out_flu["seasons"] = [{"season": f"{sn}/{str(sn + 1)[2:]}", "rr_peak": round(float(np.exp(g[j])), 3),
                                   "lo": round(float(np.exp(g[j] - 1.96 * np.sqrt(gV[j, j]))), 3),
                                   "hi": round(float(np.exp(g[j] + 1.96 * np.sqrt(gV[j, j]))), 3),
                                   "an": round(float(flu_an.get(sn, 0.0)), 0)}
                                  for j, sn in enumerate(ks)]
    # raster: seizoenscorrectie (df/jaar tijdspline) x griepcorrectie
    grid_rows = []
    mmt_ref = out_flu["zonder"]["mmt"]
    out_flu["mmt_ref"] = mmt_ref
    for dfy in (2, 4, 7, 10):
        row = {"df": dfy}
        for tag, extra in (("zonder", None), ("met", Fx)):
            if extra is None:
                b_, V_, _, _ = fit_dlnm(full, cbd, dfy, dow=True, fit_mask=fm)
            else:
                b_, V_, _, _ = fit_dlnm(full, cbd, dfy, dow=True, fit_mask=fm, extra=extra)
            m_, *_ = mmt_and_curve(cbd, b_, V_, dd["tmean"].values)
            row[tag] = {"mmt": m_}
            for lab, ref in (("vrij", m_), ("vast", mmt_ref)):
                a_, as_, c_, h_ = attributable(full.fillna({"deaths": 0}), cbd, b_, V_, ref)
                t_ = total_summary(obs_f, a_[keepd], as_[keepd], c_[keepd], h_[keepd], nyr)
                row[tag][lab] = {"cold": t_["cold_per_year"], "cold_lo": t_["cold_per_year_lo"], "cold_hi": t_["cold_per_year_hi"],
                                 "heat": t_["heat_per_year"], "heat_lo": t_["heat_per_year_lo"], "heat_hi": t_["heat_per_year_hi"]}
        print("RASTER", dfy, {k: (round(v["mmt"], 1), round(v["vrij"]["cold"]), round(v["vast"]["cold"]), round(v["vast"]["heat"])) for k, v in row.items() if k != "df"})
        grid_rows.append(row)
    out_flu["grid"] = grid_rows

    fw2 = fw[(fw["monday"] >= pd.Timestamp("1996-10-01"))]
    out_flu["flu_weekly"] = {"monday": fw2["monday"].dt.strftime("%Y-%m-%d").tolist(),
                             "pos": fw2["pos"].astype(int).tolist(), "F": fw2["F"].round(3).tolist()}
    out_flu["reduction_cold_pct"] = float((1 - out_flu["met"]["total"]["cold"] / out_flu["zonder"]["total"]["cold"]) * 100)
    out_flu["reduction_heat_pct"] = float((1 - out_flu["met"]["total"]["heat"] / out_flu["zonder"]["total"]["heat"]) * 100)
    results["flu"] = out_flu
    print("reductie kou %", out_flu["reduction_cold_pct"], "hitte %", out_flu["reduction_heat_pct"])

    # ---------------- weekmodel per leeftijd 1995-2026
    wk = weekly_iso(load_weekly_deaths(a.data), temp)
    results["weekly"] = {}
    for age in ["Totaal", "0-65", "65-80", "80+"]:
        w = wk[wk["age"] == age].rename(columns={"monday": "date"}).reset_index(drop=True)
        tkw = np.percentile(w["tmean"], [0, 10, 50, 90, 100])
        tkw[0], tkw[-1] = w["tmean"].min() - 0.1, w["tmean"].max() + 0.1
        cbw = CrossBasis(tkw, 3, None)
        cov = ((w["date"] >= COVID_START) & (w["date"] <= COVID_END)).values
        beta, V, scale, _ = fit_dlnm(w, cbw, 7, dow=False, fit_mask=~cov)
        mmt_w, grid_w, lr_w, se_w = mmt_and_curve(cbw, beta, V, w["tmean"].values)
        an, an_sim, cold, heat = attributable(w, cbw, beta, V, mmt_w)
        # eerste 3 weken (geen lag-historie) -> AN nan; zet op 0
        an = np.nan_to_num(an)
        an_sim = np.nan_to_num(an_sim)
        w["year"] = w["iso"].str[:4].astype(int)
        full_years = w.groupby("year").size()
        nyears = int((full_years >= 52).sum())
        mask_full = w["year"].isin(full_years[full_years >= 52].index).values
        results["weekly"][age] = {
            "mmt": mmt_w,
            "dispersion": float(scale),
            "curve": {"t": grid_w.tolist(), "rr": np.exp(lr_w).round(4).tolist(),
                      "lo": np.exp(lr_w - 1.96 * se_w).round(4).tolist(),
                      "hi": np.exp(lr_w + 1.96 * se_w).round(4).tolist()},
            "total": total_summary(w[mask_full], an[mask_full], an_sim[mask_full], cold[mask_full], heat[mask_full], nyears),
            "years": summarise(w, an, an_sim, cold, heat, "year"),
            "last_week": w["iso"].iloc[-1],
            "weeks_last_year": int(full_years.iloc[-1]),
        }
        print("WEEK", age, mmt_w, results["weekly"][age]["total"])

    results["meta"] = {
        "temp_source": "Open-Meteo Historical Weather API, temperature_2m_mean, De Bilt 52.109271N 5.180968E",
        "deaths_daily": "CBS StatLine 70703ned",
        "deaths_weekly": "CBS StatLine 70895ned",
        "flu": "WHO FluNet (xmart-api-public.who.int/FLUMART/VIW_FNT), Nederland, alle bronnen",
        "covid_excluded": [str(COVID_START.date()), str(COVID_END.date())],
        "nsim": NSIM,
    }
    with open(a.out, "w") as f:
        json.dump(results, f, separators=(",", ":"))
    print("geschreven:", a.out)
    if os.path.exists(a.template):
        with open(a.template, encoding="utf-8") as f:
            html = f.read()
        html = html.replace("/*__RESULTS__*/null", json.dumps(results, separators=(",", ":")))
        clim = os.path.join(a.data, "climate.json")
        html = html.replace("/*__CLIMATE__*/null", open(clim).read() if os.path.exists(clim) else "null")
        with open(a.html, "w", encoding="utf-8") as f:
            f.write(html)
        print("geschreven:", a.html)


if __name__ == "__main__":
    main()
