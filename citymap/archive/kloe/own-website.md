<!-- version = "20261203-231000" -->
# Kloe in Chiang Mai — putting the map on your own website

> **© 2026 René Smit — all rights reserved.**
> The code, design and data structure of this map are made by and remain the property of René Smit.
> **Kloe Gaye has the right to use this map** for her own website and social media. The map is provided
> to her free of charge, so ownership is not transferred (see *Usage rights* in the terms).
> The terms at <https://rcsmit.github.io/legal/> apply. Please keep this notice at the top of the files.

## Where the map is now

| What | Where |
|---|---|
| The map (live) | <https://rcsmit.github.io/citymap/archive/kloe/> |
| How the map and the sheet work | <https://rcsmit.github.io/citymap/archive/kloe/readme.html> |
| The files on GitHub | <https://github.com/rcsmit/rcsmit.github.io/tree/master/kloe> |
| All files in one download | <https://rcsmit.github.io/citymap/archive/kloe/kloe-map.zip> |
| The Google Sheet with your places | <https://docs.google.com/spreadsheets/d/1qx5ntij8bdiFIV6f3PY63sLpmSsytFM0fEvMZwDuBuc/edit> |

> **⚠ The sheet is public.** The map can only read it because it is shared as
> *Anyone with the link → Viewer*, and its address is in the map's code. So anyone who looks can open the
> sheet and read or copy everything in it. Never put anything private in it.
> Keep that sharing setting, otherwise the map shows "Error loading data".
> The sheet is in René's Google Drive: ask René to give you edit access.

You have two options. **Option 1 is the easiest** and you get René's updates automatically.

---

## Option 1 — link to the map (no copying)

Add a link on your own site to **<https://rcsmit.github.io/citymap/archive/kloe/>**, for example on your Projects page
or in the menu. Nothing else to do. When René improves the map, you get it straight away.

With Claude Code you can say:

> Add a link "Chiang Mai map" to https://rcsmit.github.io/citymap/archive/kloe/ on my Projects page, in the same style as
> the other links. Build, publish and check that it's live.

---

## Option 2 — your own copy at kloegaye.github.io/map/

Your site is built with Vite. Everything in the folder **`public/`** is copied to the website unchanged.
So the map goes into **`public/map/`**, and it will be at **<https://kloegaye.github.io/map/>**.

### 2a. With Claude Code (easiest)

Open your website project in Claude Code and paste:

> Download https://rcsmit.github.io/citymap/archive/kloe/kloe-map.zip and unzip it. Put all files from its `map` folder
> into `public/map/` in this project, with the same file names, and don't change their content.
> Build, publish to main, and check that https://kloegaye.github.io/map/ shows the map with all places.
> Then add a link "Chiang Mai map" to /map/ on my Projects page.

### 2b. By hand on the GitHub website

1. Download **<https://rcsmit.github.io/citymap/archive/kloe/kloe-map.zip>** and unzip it. You get a folder **`map`**.
2. Go to **<https://github.com/kloegaye/kloegaye.github.io>** and click the folder **`public`**.
3. Click **Add file → Upload files**.
4. Drag the whole **`map`** folder (not the files one by one) into the upload box.
   GitHub keeps the folder name, so the files land in `public/map/`.
5. Under *Commit changes* choose **Commit directly to the `main` branch** and click **Commit changes**.
6. Click the **Actions** tab and wait until "Deploy to GitHub Pages" has a green tick (1–2 minutes).
7. Open **<https://kloegaye.github.io/map/>** (refresh hard if you see an old page).
8. Add a link to `/map/` on your site, for example on your Projects page.

### Good to know about your own copy

- **The sheet stays the same.** Your copy reads the same Google Sheet, so adding a place in the sheet
  changes both rcsmit.github.io/kloe and kloegaye.github.io/map.
- **The engine updates itself.** `index.html` loads the map engine from
  `https://rcsmit.github.io/citymap/citymap.js`, so fixes and new features reach your copy without you doing
  anything. Only `index.html` (settings), `kloe.css` (look) and the font files live in your folder; when René
  sends a new version of those, upload them to `public/map/` the same way (GitHub asks to replace them: yes),
  or ask Claude Code to do it.
- **Keep the file names** (`index.html`, `kloe.css`, the font files, `favicon.ico`,
  `maplinks_to_txt_us.html`, `README.md`, `readme.html`). The map looks for those exact names.
- **Keep the copyright notice** at the top of the files. The terms at <https://rcsmit.github.io/legal/> apply.
- **Adding places** works exactly as described in the guide: <https://rcsmit.github.io/citymap/archive/kloe/readme.html>.
  The helper page for coordinates is also in your copy: `kloegaye.github.io/map/maplinks_to_txt_us.html`.

---

## Something doesn't work?

| Problem | Check |
|---|---|
| kloegaye.github.io/map/ gives "404" | Are the files in `public/map/` (not `public/map/map/`)? Did the Action finish with a green tick? |
| The page is empty or unstyled | Were all files uploaded, also `kloe.css` and `minimal.css`? Is rcsmit.github.io/citymap/citymap.js reachable? |
| "Error loading data" | Is the sheet still shared as *Anyone with the link → Viewer*? |
| A place is missing | See "Something doesn't look right?" in the guide: <https://rcsmit.github.io/citymap/archive/kloe/readme.html> |

---

© 2026 René Smit · Kloe Gaye has the right to use this map (free of charge, ownership not transferred) · Terms: <https://rcsmit.github.io/legal/>
