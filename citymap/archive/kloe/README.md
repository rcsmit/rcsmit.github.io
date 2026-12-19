<!-- version = "20261203-231000" -->
# Kloe in Chiang Mai — how it works

> **© 2026 René Smit — all rights reserved.**
> The code, design and data structure of this map (`index.html`, `kloe.css`, the shared engine
> `citymap.js` / `citymap.css` and this guide) are made by and remain the property of René Smit.
> **Kloe Gaye has the right to use this map** for her own website and social media.
> The map is provided to her free of charge, so ownership is not transferred
> (see *Usage rights* in the terms).
> The terms at <https://rcsmit.github.io/legal/> apply.

The map reads all its places from a Google Sheet. **To change the map, you only change the sheet.**
You never need to touch the website files.

- Sheet: **Kloe in Chiang Mai** (it must stay shared as *Anyone with the link → Viewer*)
  <https://docs.google.com/spreadsheets/d/1qx5ntij8bdiFIV6f3PY63sLpmSsytFM0fEvMZwDuBuc/edit>
- Places are in the tab **`kloe_chiangmai`**
- Layer descriptions are in the tab **`L_kloe_chiangmai`**

After you edit the sheet, reload the map page. Changes usually show up within a minute.

Want the map on your own website (kloegaye.github.io)? See
[Putting the map on your own website](github-guide.html).

> **⚠ The sheet is public.** Its address is in the map's code, and anyone can see that code in their
> browser, so anyone who looks can open the sheet and read or copy **everything** in it, also the
> columns the map doesn't show. They can't change anything.
> **Never put anything private in this sheet:** no phone numbers or e-mail addresses of people,
> no passwords, no notes that are not meant for the public.

---

## Using the map

| You want to… | Do this |
|---|---|
| Show or hide a layer | Click the layer name in the left sidebar |
| See the sublayers (e.g. Cafés → Bakeries) | Click the small arrow ▸ in front of the layer |
| See **only one** layer | **Double-click** that layer |
| Show everything again | **Select all** |
| Find a place | Type in **Search** (searches name, address and remarks) |
| See the place on the map | Click its name in the list on the right |
| Places outside the view | The small arrows at the edges of the map (↑ 7, → 6 …) show how many places lie in that direction. Click one to zoom out to them |
| Find yourself | The ⌖ button (top right) shows your location; the **km** in the list then measures from you |
| Back to the start view | The ⛶ button under it |
| Sort the list | Choose an option under **Sort** (distance, rating, reviews…) |

The list on the right only shows the places inside the visible part of the map.
A 💛 after a name means: one of Kloe's favourites.

---

## Adding a place (tab `kloe_chiangmai`)

One row = one place. Spell the column names exactly as they are and don't rename them.
A place that is in two of your lists gets two rows (one per layer).

### Step 1 — name and location with **Maps Links to TXT**

The page **Maps Links to TXT** turns Google Maps links into name + coordinates, ready to paste.
It sits in the same folder as the map:
**<https://rcsmit.github.io/citymap/archive/kloe/maplinks_to_txt_us.html>**

Its standard settings already fit your sheet: *Auto mode*, *Tabs between columns*,
*Empty column after name* and *Coordinates* on; *Header row* and *Decimal comma* off, so the coordinates
get a decimal *point* (`18.7883`), like your sheet. Leave the options as they are.
The page remembers your settings, so if something looks wrong, check them first.

Then, for every new place:

1. In Google Maps, open the place and copy its link: **Share → Copy link**, or copy the address bar.
   Several places at once? Put the links in a list, one per line, and copy the whole list.
2. Open **Maps Links to TXT** and press **Ctrl+V** (Mac: **⌘+V**) anywhere on the page.
   The result is **copied automatically** ("… converted and copied").
3. In the sheet, click the **`naam`** cell (column D) of the first empty row and press **Ctrl+V**.
   Name, (empty) address, LAT and LON land in columns D–G. With several links you get one row per link.

Good to know:
- **Only paste into empty rows.** The paste also fills the `address` cell (with nothing).
- **Short links** (`maps.app.goo.gl/…`) take a few seconds. If one can't be converted, it appears under
  *Unresolved short links*: open it, copy the long address from the browser and paste that instead.
- **Check the name.** It comes from Google Maps and is sometimes in Thai or longer than you want.
- **Check the numbers.** In Chiang Mai `LAT` is about **18–19** and `LON` about **98–99**. If a dot ends up
  far away, the two are probably swapped.

### Step 2 — fill in the rest of the row

| Column | What to put in it | Needed? |
|---|---|---|
| `Id` | The next number (last Id + 1) | Recommended |
| `Layer` | Main layer, spelled **exactly** as in the list below | **Yes** |
| `Sublayer` | Sublayer, spelled exactly as below, or empty | Only for Cafés, Bars and Day Trips |
| `naam` | Name of the place (from step 1) | **Yes** |
| `LAT`, `LON` | Coordinates (from step 1) | **Yes** |
| `remarks` | One or two sentences, shown in the list and the popup | Recommended |
| `kloe_note` | Your own label, e.g. `personal favourite`, `underrated`, `newly opened!`. If it contains the word **favourite**, the place gets a 💛 | Optional |
| `address`, `website` | Shown in the popup | Optional |
| `instagram_url` | Link to your reel or post about the place; it plays in the popup on a computer | Optional |
| `region`, `source`, `info_from`, `check` | For your own notes; the map doesn't show them | Optional |
| `google_maps_url`, `google_maps_name`, `google_rating`, `rating_count`, `rating_date` | Google data (★ and number of reviews in the list). Leave empty if you don't have it | Optional |

### Layers and sublayers

| `Layer` | `Sublayer` |
|---|---|
| Cafés | Instagram Cafés · Chill Working Days · Working Late · Nimman · Old City · With a View · Bookstore Cafés · Bakeries |
| Bars | Rooftop Bars · Wine Bars |
| Weekend Markets | *(empty)* |
| Art Galleries & Exhibition Spaces | *(empty)* |
| Community Events & Spaces | *(empty)* |
| Malls & Shopping Centres | *(empty)* |
| Unique Experiences | *(empty)* |
| Day Trips | Mae Rim · Mae Kampong · Chiang Dao |

A name that is spelled differently (e.g. `Cafes` without the é) is not an error: it becomes a **new,
separate layer**. If an unexpected layer appears, check the spelling. To make a brand-new layer or
sublayer, just type a new name; it appears on the map automatically.

### Layer descriptions (tab `L_kloe_chiangmai`)

The description shows above that layer in the list. One row per layer or sublayer:
`Id`, `Layer`, `Sublayer`, `Description` (one sentence), `Source`.

---

## Something doesn't look right?

| Problem | Check |
|---|---|
| A place is missing | Are `naam`, `LAT` and `LON` filled? Is its layer switched on? Is the search box empty? |
| A dot is in the wrong place | `LAT` and `LON` swapped, a typo, or a number without its decimal point |
| An extra, unexpected layer | A spelling difference in `Layer` or `Sublayer` |
| No 💛 | Does `kloe_note` contain the word `favourite` (British spelling, with a **u**)? |
| No reel in the popup | Is `instagram_url` a full link to a reel/post, and is the reel public? Phones only show a link |
| "Error loading data" | Is the sheet still shared as *Anyone with the link → Viewer*? Were the tabs renamed? |
| My change doesn't show | Reload the page (on a phone: close and reopen the tab) |

**Never rename** the tabs `kloe_chiangmai` and `L_kloe_chiangmai` or the columns listed above.
The map looks for those exact names.

---

© 2026 René Smit · Kloe Gaye has the right to use this map (free of charge, ownership not transferred) · Terms: <https://rcsmit.github.io/legal/>
