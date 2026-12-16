# koudte_sterfte

version = "20261217-014500"

Mortality from cold and heat in the Netherlands. The analysis uses CBS deaths, Open-Meteo temperature and WHO FluNet influenza data.

Online: https://rcsmit.github.io/koudte_sterfte/

Code: [`scripts/temp_mortality.py`](scripts/temp_mortality.py) (analysis and dashboard).

## 1. Contents

| File | Description |
|---|---|
| `index.html` | Interactive dashboard. It shows all results. |
| `artikel.html` | Article for a general audience. It has charts, background boxes and a calculator. |
| `rekenhulp.html` | Calculator for a targeted gas subsidy. |
| `kopieren.html` | Copy page for WordPress. It has a button that copies the article. |
| `kou-hitte-curve.png` | Chart: relative mortality risk per daily mean temperature. |
| `kou-hitte-per-jaar.png` | Chart: deaths from cold and heat per year. |
| `kou-hitte-opwarming.png` | Chart: extra heat deaths and avoided cold deaths from global warming per year. |
| `favicon.ico` | Favicon. |
| `data/` | Downloaded source data and `results.json`. See [`data/README.md`](data/README.md). |
| `scripts/` | Python scripts and HTML templates. See [`scripts/README.md`](scripts/README.md). |

## 2. Data sources

| Source | Content | Period |
|---|---|---|
| CBS StatLine 70703ned | Deaths per day, total population | 1995–2025 |
| CBS StatLine 70895ned | Deaths per week, per age group | 1995 – last published week |
| Open-Meteo Historical Weather API | Daily mean temperature (`temperature_2m_mean`), De Bilt, 52.109271 N 5.180968 E | 1994–2026 |
| WHO FluNet | Positive influenza samples per week, Netherlands, all sources | Oct 1996 – now |

The temperature source is the same as on https://rcsmit.github.io/weather.

## 3. Method

1. The model is a quasi-Poisson time-series model with a distributed lag non-linear model (DLNM).
2. The temperature basis is a natural spline. The knots are at the 10th, 50th and 90th percentile.
3. The lag basis is a natural spline over 0–21 days. It has 3 knots on a log scale.
4. A natural spline of time (7 df per year) controls trend and season. A day-of-week term is also in the model.
5. The model does not use the period 1 March 2020 – 30 June 2022 for estimation (COVID-19).
6. The minimum mortality temperature (MMT) is the lowest point of the cumulative curve between P1 and P99.
7. Attributable deaths use the forward method of Gasparrini & Leone (2014). Cold is below the MMT. Heat is above the MMT.
8. The 95% intervals come from 1000 Monte Carlo draws of the coefficients.
9. The weekly model per age group uses lag 0–3 weeks.
10. The influenza correction uses FluNet positives per week. Each season (July–June) is scaled to its own peak (0–1). The model has one coefficient per season. The period is 1997–2025.

## 4. Main results

| Result | Value |
|---|---|
| MMT | 16.3 °C (daily mean) |
| Cold deaths per year (1995–2025) | 5,720 (95%: 4,300–7,130), 3.9% of all deaths |
| Heat deaths per year (1995–2025) | 660 (95%: 520–790), 0.45% of all deaths |
| Cold with influenza correction (1997–2025) | 6,130 per year |
| Heat with influenza correction (1997–2025) | 710 per year |

The influenza correction does not decrease cold mortality in the main model. The time spline already removes most influenza waves.

### Comparison with RIVM (report 2026-0005)

RIVM gives 7,500 cold deaths and 860 heat deaths per year (report 2026-0005, section 4.5 "Impact", page 38: https://www.rivm.nl/bibliotheek/rapporten/2026-0005.pdf). RIVM uses the curve of 2010–2019 and the population of 2021. This model gives:

| Variant | Cold per year | Heat per year |
|---|---|---|
| Main model (curve 1995–2025, mean mortality) | 5,720 | 660 |
| Same curve × deaths of 2021 | 6,740 | 780 |
| Curve 2010–2019, deaths of 2010–2019 | 7,390 | 460 |
| Curve 2010–2019 × deaths of 2021 | 8,740 | 540 |

The period of the curve and the mortality level of 2021 explain most of the difference. The script calculates this table again in `results.json` (key `daily.rivm`).

### Effect of global warming (2000–2025)

| Result | Value per year (mean) |
|---|---|
| Extra heat deaths from warming | 370 |
| Avoided cold deaths from warming | 1,660 |
| Net: fewer deaths | 1,300 |

The net result is above zero in all 26 years (lower limit of the 95% interval). Count the Cold (Lomborg 2026), scaled to the Netherlands, gives 370 extra heat deaths, 1,060 avoided cold deaths and 680 fewer deaths per year.

CAUTION: This result is about the past. Projections for Europe (Masselot et al. 2025) show more deaths from heat than fewer deaths from cold with more warming, except in Northern Europe. Researchers do not agree how much winter mortality is caused by cold.

## 5. Gas subsidy estimate

The calculator (`rekenhulp.html`) gives an order-of-magnitude estimate. It does not use a direct measurement.

1. Prevented deaths = cold deaths × share of households × vulnerability × preventable fraction.
2. Cost = households × degrees × 125 m³ per degree × gas price × 1.10.
3. Cost per life year = cost ÷ prevented deaths ÷ life years per prevented death.

CAUTION: The vulnerability and the preventable fraction come from UK research (Marmot Review, 2011) and from assumptions. Change them in the calculator to see their effect.

## 6. Publish the article in WordPress

1. Put the folder online at `https://rcsmit.github.io/koudte_sterfte/`.
2. Open `https://rcsmit.github.io/koudte_sterfte/kopieren.html` in the browser.
3. Click **1. Kopieer titel**.
4. Paste the title into the title field in WordPress.
5. Click **2. Kopieer artikel**.
6. Click in an empty block in WordPress.
7. Paste (Ctrl+V or Cmd+V).
8. Check the preview.

CAUTION: The charts in the article load from the online folder. Do step 1 before you paste. If you do not, the images do not show.

NOTE: WordPress changes the background boxes into Quote blocks. The boxes stay open. WordPress cannot collapse them after a paste.

## 7. Rebuild all files

Requirements: Python 3.11 or higher, `numpy`, `pandas`, `statsmodels`, `patsy`, `beautifulsoup4`, `playwright` (with Chromium).

1. Open a terminal in the folder `koudte_sterfte`.
2. Install the packages:
   ```
   pip install numpy pandas statsmodels patsy beautifulsoup4 playwright
   python -m playwright install chromium
   ```
3. Calculate the effect of global warming:
   ```
   python scripts/climate_counterfactual.py --data data --out data/climate.json
   ```
4. Run the analysis and make the dashboard:
   ```
   python scripts/temp_mortality.py --data data --out data/results.json --template scripts/template.html --html index.html
   ```
5. Make the article and the calculator:
   ```
   python scripts/build_article.py data/results.json scripts/article_template.html artikel.html scripts/rekenhulp_template.html rekenhulp.html
   ```
6. Make the copy page and the chart images:
   ```
   python scripts/make_copypaste.py artikel.html .
   ```

The scripts use the files in `data/` when they exist. To get new data, delete the file in `data/`. The script then downloads it again.

WARNING: Do not delete `data/cbs_daily_deaths.csv` without a working internet connection. The script must download 31 years of daily data from CBS again.

## 8. Limitations

- One weather station point (De Bilt) represents the full country.
- Open-Meteo is an ERA5 reanalysis. It is not KNMI station data.
- The model does not correct for air pollution, humidity, RSV or COVID-19.
- One curve covers 31 years. Adaptation and a changing MMT are not in the model.
- The MMT is on a flat part of the curve (14–19 °C). Model choices change it.
- The CBS weekly data for 2026 are provisional.

## 9. References

1. Gasparrini A. et al. (2015). Mortality risk attributable to high and low ambient temperature. *The Lancet*.
2. Gasparrini A. & Leone M. (2014). Attributable risk from distributed lag models. *BMC Medical Research Methodology*.
3. Kunst A.E. et al. (1993). Outdoor air temperature and mortality in the Netherlands. *American Journal of Epidemiology*.
4. Lomborg B. (2026). Informative climate change analysis needs to account for both heat and cold deaths. *Risk Analysis*. https://countthecold.com/
5. Masselot P. et al. (2025). Estimating future heat-related and cold-related mortality under climate change, demographic and adaptation scenarios in 854 European cities. *Nature Medicine*.
6. Ebi K.L. & Mills D. (2013). Winter mortality in a warming climate: a reassessment. *WIREs Climate Change*.
7. Marmot Review Team (2011). *The Health Impacts of Cold Homes and Fuel Poverty*.
8. CBS/TNO (2026). Monitor Energiearmoede 2025.
9. Zorginstituut Nederland. Reference values for cost-effectiveness (€20,000–€80,000 per QALY).
10. René Smit. [Van correlatie naar causaliteit](https://rene-smit.com/van-correlatie-naar-causaliteit-hoe-temperatuur-de-sterfte-beinvloedt-mechanismen-lag-effecten-en-limieten-van-het-bewijs/).
