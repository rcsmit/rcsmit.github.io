# Handstand reels — Manual

<!-- version = "20261213-144851" -->

Live page: https://rcsmit.github.io/hs_reels/

This manual uses ASD-STE100 Simplified Technical English.

## 1. Description

The page shows Instagram reels about handstands. The data is in the worksheet `handstand` of a public Google Sheet.

- `index.html` holds only the settings.
- The code is in `../instacoll/instacoll.js`. The page https://rcsmit.github.io/instacoll/ uses the same code.
- The full manual is in `instacoll/README.MD`.

CAUTION: A change in `instacoll/instacoll.js` changes this page and the instacoll page. Test both pages after a change.

## 2. Settings of this page

| Setting | Value | Result |
|---|---|---|
| `worksheet` | `"handstand"` | The page reads the worksheet `handstand`. |
| `searchScope` | `"all"` | The search always looks in all collections. A click on a pill clears the search. |
| `defaultSort` | `"id_asc"` | The page shows the lowest ID first. |
| `defaultChipSort` | `"name_asc"` | The collection pills are in alphabetical order. |
| `cardFields` | `["fav","id","where"]` | The line above each reel shows the favorite, the ID and the collection / subcategory. |
| `underscoreLabel` | `" & "` | `entries_exits` shows as `entries & exits`. |
| `sortStorageKey` | `"insta_sort_hs"` | The browser keeps the order of the reels. |
| `legacyAliases` | Old category names | Old links, for example `?schoulders`, continue to work. |

## 3. Columns of the worksheet `handstand`

| Column | Used for |
|---|---|
| `id` | ID above each reel, sort |
| `collection` | Collection pills |
| `subcategory` | Subcategory pills |
| `url` | Embed. If `url` is empty, the page uses `reel_id` and `type`. |
| `caption_in_video` | Search ("Text in video") |
| `caption under video` | Search ("Caption") |
| `ranking` | Favorites: `1`, `2`, `3` … are always at the top |
| `type` | `reel` or `p` |
| `status` | `hidden` removes the row from the page |
| `user` | Search ("Author") |
| `reel_id` | URL when `url` is empty |
| `date_added` | Sort by date |
| `added_by` | Search |
| `own notes` | Search ("Notes") |
| `tags` | Search |
| `added_later` | Not used by the page. It shows which rows were added later from `Blad1`. |

## 4. Links

| URL | Result |
|---|---|
| `?coll=entries_exits` | Opens the collection entries & exits |
| `?coll=entries_exits&subcat=bailout` | Opens the subcategory bailout |
| `?bailout` | Old link. Opens the subcategory bailout. |
| `?q=press` | Searches for "press" in all collections |
| `?sort=id_desc` | Shows the highest ID first |

See `instacoll/README.MD`, section 8, for all parameters.

## 5. Related

- Blog post: https://rene-smit.com/sharing-an-instagram-collection-when-instagram-wont-let-you/
