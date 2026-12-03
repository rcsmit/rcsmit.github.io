<!-- version = "20261203-231000" -->
# Kloe in Chiang Mai — putting the map on your own website

> **© 2026 René Smit — all rights reserved.**
> The code, design and data structure of this map are made by and remain the property of René Smit.
> **Kloe Gaye has the right to use this map** for her own website and social media.
> The map is provided to her free of charge, so ownership is not transferred
> (see *Usage rights* in the terms). The terms at <https://rcsmit.github.io/legal/> apply.

Right now the map lives on René's site:

- Map: <https://rcsmit.github.io/kloe/>
- Files: <https://github.com/rcsmit/rcsmit.github.io/tree/master/kloe>
- How the map and the sheet work: <https://rcsmit.github.io/kloe/readme.html>

This guide explains how to put the same map on **your** site, so it opens at
**<https://kloegaye.github.io/chiangmai/>**. Nothing else on your site changes.

---

## Before you start: the sheet is public

The map reads its places from the Google Sheet **Kloe in Chiang Mai**. Wherever the map is hosted,
the sheet stays the same, and it must stay shared as *Anyone with the link → Viewer*.
That means **anyone can open the sheet and read or copy everything in it**, including the
columns the map doesn't show. Never put anything private in it: no phone numbers or e-mail addresses
of people, no passwords, no notes that are not meant for the public.

René owns the sheet. To add or change places yourself, send René the Google account (e-mail) you use,
and he will give you **Editor** access. How to add places is explained in the
[guide](https://rcsmit.github.io/kloe/readme.html).

---

## Option A — the easiest: ask Claude Code to do it

Your website is already set up to work with Claude Code. Open it the way you normally do and paste
this message:

> Please add my Chiang Mai map to my site. Download every file from
> https://github.com/rcsmit/rcsmit.github.io/tree/master/kloe and put them, unchanged, in a new folder
> `public/chiangmai/` of this repository (so the map opens at https://kloegaye.github.io/chiangmai/).
> Don't change the files and don't touch anything else on the site. Then build, publish and check that
> https://kloegaye.github.io/chiangmai/ shows the map.

That's all. Claude Code will tell you when it's live.

---

## Option B — by hand, on the GitHub website

You only need a browser.

1. **Download the files.** Go to <https://download-directory.github.io/?url=https://github.com/rcsmit/rcsmit.github.io/tree/master/kloe>.
   It downloads the folder as a `.zip` file. Unzip it on your computer.
   Rename the unzipped folder to **`chiangmai`**.
2. **Open your repository**: <https://github.com/kloegaye/kloegaye.github.io> and click the folder **`public`**.
3. Click **Add file → Upload files**.
4. **Drag the whole `chiangmai` folder** from your computer into the upload area
   (drag the folder itself, not the files inside it; this works in Chrome, Edge and Firefox).
   Check the list: every file should start with `public/chiangmai/…`.
5. At the bottom, choose **Commit directly to the `main` branch** and click **Commit changes**.
6. Wait 2–3 minutes. Your site rebuilds by itself (you can watch it under the **Actions** tab;
   a green tick means done). Then open **<https://kloegaye.github.io/chiangmai/>**.

**Don't change the files.** Everything about the content (places, texts, layers, your 💛 favourites)
is changed in the sheet, not in the files. The guide is then also on your site:
<https://kloegaye.github.io/chiangmai/readme.html>.

---

## Let René keep the map up to date

When René improves the map, he can put the new version straight into your site, if you give him access.

**Can you give access to only that one folder?** No. On GitHub, access is given per repository, not per
folder. René gets access to the whole `kloegaye.github.io` repository. The agreement is that he only changes
the folder `public/chiangmai/`, and every change he makes is visible in the repository's history
(**Commits**), so you can always see what was changed and by whom, and undo it.

To add René:

1. Open <https://github.com/kloegaye/kloegaye.github.io/settings/access>
   (or: your repository → **Settings** → **Collaborators**).
   GitHub may ask for your password or a code.
2. Click **Add people**.
3. Type **`rcsmit`**, choose **René Smit (rcsmit)** and click **Add rcsmit to this repository**.
4. René gets an invitation by e-mail and accepts it. Done.

You can remove his access at any time on the same page.

If you'd rather not give access: René sends you the new files, and you repeat
Option A or Option B (upload the folder again; GitHub replaces the old files).

---

## Links

| What | Where |
|---|---|
| The map (after installing) | <https://kloegaye.github.io/chiangmai/> |
| How the map and the sheet work | <https://kloegaye.github.io/chiangmai/readme.html> (or <https://rcsmit.github.io/kloe/readme.html>) |
| Turn Google Maps links into rows for the sheet | <https://kloegaye.github.io/chiangmai/maplinks_to_txt_us.html> |
| The sheet | <https://docs.google.com/spreadsheets/d/1qx5ntij8bdiFIV6f3PY63sLpmSsytFM0fEvMZwDuBuc/edit> |
| Terms (usage rights, liability) | <https://rcsmit.github.io/legal/> |

---

© 2026 René Smit · Kloe Gaye has the right to use this map (free of charge, ownership not transferred) · Terms: <https://rcsmit.github.io/legal/>
