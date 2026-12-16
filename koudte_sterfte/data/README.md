# koudte_sterfte/data

version = "20261217-001000"

This folder contains the downloaded source data and the model results. `scripts/temp_mortality.py` uses these files. If a file is missing, the script downloads it again.

## 1. Files

| File | Source | Content |
|---|---|---|
| `cbs_daily_deaths.csv` | CBS StatLine [70703ned](https://opendata.cbs.nl/statline/#/CBS/nl/dataset/70703ned) | Deaths per day, men and women, 1995-01-01 to 2025-12-31. Columns: `date`, `deaths`. |
| `cbs_10000.json` | CBS StatLine [70895ned](https://opendata.cbs.nl/statline/#/CBS/nl/dataset/70895ned) | Deaths per week, all ages. |
| `cbs_41700.json` | CBS StatLine 70895ned | Deaths per week, age 0–65. |
| `cbs_53950.json` | CBS StatLine 70895ned | Deaths per week, age 65–80. |
| `cbs_21700.json` | CBS StatLine 70895ned | Deaths per week, age 80 and older. |
| `openmeteo_debilt.json` | [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api) | Daily mean, maximum and minimum temperature, De Bilt (52.109271 N, 5.180968 E), 1994-11-01 to 2026-12-10. |
| `flu/flunet_nld.csv` | [WHO FluNet](https://www.who.int/tools/flunet) | Influenza samples per week, Netherlands, from October 1996. The model uses column `INF_ALL` (positive samples). |
| `giss_gmst.csv` | [NASA GISTEMP v4](https://data.giss.nasa.gov/gistemp/) | Global mean temperature anomaly per year (column `J-D`). |
| `openmeteo_debilt_1950.json` | Open-Meteo Historical Weather API | Daily mean temperature De Bilt, 1950-01-01 to 1994-10-31. Used only for the local warming per month. |
| `countthecold_countries.json` | [Count the Cold](https://countthecold.com/) | Heat and cold deaths with and without global warming per country, 2000–2025 (Lomborg 2026). Only the Netherlands is used. |
| `climate.json` | `scripts/climate_counterfactual.py` | Extra heat deaths and avoided cold deaths from global warming per year, 2000–2025. |
| `results.json` | `scripts/temp_mortality.py` | All model results. The dashboard and the article use this file. |

## 2. CBS weeks

CBS splits weeks at the year boundary. Week 0, week 1 and week 53 can have fewer than 7 days. The title of the period gives the number of days (for example "2020 week 1 (5 dagen)").

The script adds the parts together into ISO weeks (Monday to Sunday). The script uses only ISO weeks with 7 days of data.

## 3. Influenza data

The number of tests increased much after 2020. Thus the number of positive samples is not comparable between years.

1. The script adds all sources (sentinel, non-sentinel, not defined) per week.
2. The script divides each week by the maximum of its season (July–June).
3. The result `F` is between 0 and 1. It shows when influenza was present, not how severe it was.

## 4. Main keys in results.json

| Key | Content |
|---|---|
| `daily` | Daily model 1995–2025: MMT, curve, lag curves, totals, years, months, temperature bins, sensitivity, daily series. |
| `flu` | Model with and without influenza correction (1997–2025), grid of seasonal control, effect per influenza season. |
| `weekly` | Weekly model per age group (`Totaal`, `0-65`, `65-80`, `80+`). |
| `meta` | Sources and settings. |

## 5. Update the data

1. Delete the file that you want to update.
2. Run `scripts/temp_mortality.py` (see `scripts/README.md`).

CAUTION: For `cbs_daily_deaths.csv`, also delete `daily_*.json` if they are present. If you do not, the script uses the old files again.

CAUTION: The Open-Meteo URL in the script has a fixed end date. Change `end_date` in `load_temperature()` to get newer temperature data.

NOTE: CBS weekly data for the most recent weeks are provisional. They can change.

## 6. License and attribution

- CBS StatLine: CC BY 4.0. Source: CBS.
- Open-Meteo: CC BY 4.0. Source: Open-Meteo.com.
- WHO FluNet: data from the Global Influenza Surveillance and Response System (GISRS), supplied by RIVM and Nivel for the Netherlands.
