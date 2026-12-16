# koudte_sterfte/scripts

version = "20261217-001000"

This folder contains the scripts and templates that make all pages in `koudte_sterfte/`.

## 1. Files

| File | Type | Function |
|---|---|---|
| `temp_mortality.py` | Python | Downloads the data, fits the models, writes `data/results.json` and makes `index.html` (dashboard). |
| `build_article.py` | Python | Makes `artikel.html` and `rekenhulp.html` from `results.json`. |
| `climate_counterfactual.py` | Python | Calculates extra heat deaths and avoided cold deaths from global warming, 2000–2025 (same question as countthecold.com). Writes `data/climate.json`. |
| `make_copypaste.py` | Python | Makes `kopieren.html` (copy page for WordPress) and the two chart images (PNG). |
| `template.html` | HTML template | Layout of the dashboard. `temp_mortality.py` puts the results into it. |
| `article_template.html` | HTML template | Text and layout of the article. |
| `rekenhulp_template.html` | HTML template | Layout and formulas of the gas subsidy calculator. |

## 2. Order of the steps

The scripts use the output of the previous script. Run them in this order.

1. `climate_counterfactual.py` → `data/climate.json`
2. `temp_mortality.py` → `data/results.json`, `index.html` (reads `data/climate.json`)
3. `build_article.py` → `artikel.html`, `rekenhulp.html` (reads `data/climate.json`)
4. `make_copypaste.py` → `kopieren.html`, `kou-hitte-curve.png`, `kou-hitte-per-jaar.png`, `kou-hitte-opwarming.png`

NOTE: If `data/climate.json` does not exist, the dashboard hides the section "Wat doet de opwarming?". The article then has an empty chart.

## 3. Commands

Open a terminal in the folder `koudte_sterfte` (one level above this folder). Then run:

```
python scripts/climate_counterfactual.py --data data --out data/climate.json
python scripts/temp_mortality.py --data data --out data/results.json --template scripts/template.html --html index.html
python scripts/build_article.py data/results.json scripts/article_template.html artikel.html scripts/rekenhulp_template.html rekenhulp.html
python scripts/make_copypaste.py artikel.html .
```


Run time: approximately 30 seconds each for step 1 and step 2 on a normal computer.

## 4. Requirements

- Python 3.11 or higher
- `numpy`, `pandas`, `statsmodels`, `patsy` (step 1)
- `beautifulsoup4`, `playwright` with Chromium (step 3)

```
pip install numpy pandas statsmodels patsy beautifulsoup4 playwright
python -m playwright install chromium
```

## 5. temp_mortality.py in short

1. The script reads the cached files in `data/`. If a file is missing, the script downloads it.
2. The script fits a daily quasi-Poisson DLNM (lag 0–21 days) for 1995–2025.
3. The script calculates the minimum mortality temperature (MMT) and the deaths attributable to cold and heat.
4. The script repeats the model with 4 and 10 df per year (sensitivity).
5. The script fits the model with and without influenza correction for 1997–2025.
6. The script fits a weekly model (lag 0–3 weeks) per age group.
7. The script writes all results to `results.json` and puts them into the dashboard.

## 6. Change the text of the article

1. Edit `article_template.html`.
2. Run step 3 and step 4 again.

CAUTION: `make_copypaste.py` searches for some sentences in the article. If you change the sentence "met een paar aannames die je hieronder zelf kunt aanpassen.", the script stops with an error. Change the sentence in `make_copypaste.py` too.

CAUTION: Do not change the placeholders `/*__RESULTS__*/null`, `/*__CLIMATE__*/null`, `/*__DATA__*/null` and `/*__BASE__*/0` in the templates. The scripts replace them with the data.

## 7. Change the gas subsidy assumptions

The fixed values are in `rekenhulp_template.html` and in `article_template.html`:

| Constant | Value | Meaning |
|---|---|---|
| `HH_TOT` | 503,000 / 0.06 | Total number of households (8.4 million) |
| `M3` | 125 | m³ gas per degree per year |
| `PRICE` | 1.35 | Gas price per m³ (article) |
| `ADMIN` | 0.10 | Administration costs (10%) |

Change the value in both files. Then run step 3 and step 4 again.

## 8. climate_counterfactual.py in short

1. The script reads the global mean temperature (NASA GISTEMP v4) and smooths it over 4 years.
2. The script calculates the warming per year relative to 1880–1900.
3. For each calendar month, the script regresses the De Bilt monthly temperature (1950–2025) on the global temperature. The slope is the local warming per degree of global warming.
4. The script subtracts the local warming from each daily temperature. This gives the counterfactual temperature without warming.
5. The script calculates heat and cold deaths with the real and with the counterfactual temperature. It uses the same curve and the same MMT.
6. Extra heat deaths = heat (real) − heat (counterfactual). Avoided cold deaths = cold (counterfactual) − cold (real).
7. The script reads the Count the Cold country data for the Netherlands (47 cities, adults). It scales the numbers to the full country with the number of adults (CBS 2010).

CAUTION: The 95% intervals show only the uncertainty of the curve. They do not include the uncertainty of the local warming or of the counterfactual.
