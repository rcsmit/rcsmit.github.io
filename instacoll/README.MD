# Insta Collections — Manual

<!-- version = "20261213-154000" -->

Live page: https://rcsmit.github.io/instacoll/

This manual uses ASD-STE100 Simplified Technical English.

## 1. Description

Insta Collections is a web page. It shows Instagram posts and reels from a Google Sheet.

- The page has two files: `index.html` and `instacoll.js`.
  - `index.html` holds only the settings (section 6).
  - `instacoll.js` holds the code. It builds the complete page.
- The page https://rcsmit.github.io/hs_reels/ uses the same `instacoll.js` (section 11).
- The page reads the data from the Google Sheet each time it opens.
- The page groups the posts by collection. A collection can have subcategories.
- You can search the posts.
- You can sort the posts by ID, date, likes or comments.
- You can sort the collections by number of posts or by name.

WARNING: The data is in a public Google Sheet. Anyone with the link can read it. See section 5.

## 2. Overview of the process

1. You give one prompt to Muse.
2. Muse reads your saved posts on Instagram.
3. Muse puts the posts into collections.
4. Muse makes a CSV file with one row for each post.
5. You make a new Google Sheet and make it public.
6. You put the CSV data in the Google Sheet.
7. You set the ID of the sheet in `index.html` (section 6).
8. The page reads the Google Sheet and shows the posts.

## 3. Make the CSV file with Muse

### 3.1 Prompt

Give this prompt to Muse in one message:

```text
Organize my saved posts on Instagram. Make a new collection when you think that it is necessary.
After each 250 posts, give a progress update as x/total. Also give the estimated time to completion.
Put all posts in a CSV file with these columns:
id, media_id, url, author, created_at, collection, status, caption_first_300, thumbnail_text, likes, comments.
- caption_first_300: the first 300 characters of the caption.
- thumbnail_text: the text in the thumbnail.
- likes and comments: the number of likes and comments.
```

Dutch version of the prompt:

```text
Organiseer mijn opgeslagen posts op Instagram. Maak een nieuwe verzameling als je dat goed lijkt.
Geef me bij elke 250 een voortgangsupdate x/totaal. Geef ook een ETA.
Zet alle posts in een CSV met positie, URL, auteur, datum, collectie en status.
Zet ook de tekst in de thumbnail en de eerste 300 tekens van de caption erin,
en het aantal likes en comments.
```

NOTE: If the column names in the CSV are different, change them in row 1 of the sheet. Use the names in section 4.

### 3.2 Procedure

1. Open Muse.
2. Give the prompt in 3.1 to Muse.
3. Wait for the progress updates. Each update shows x/total and the estimated time.
4. Download the CSV file when Muse is ready.

CAUTION: Muse uses your Instagram account. Many requests in a short time can cause a temporary block (error 429, "try again later"). If this occurs, stop. Continue later.

## 4. Columns

The first row of the sheet must have the column names. The names are not case-sensitive. The page ignores columns that it does not know.

Some fields have more than one possible column name. The page uses the first column that has a value.

| Column | Contents | Used by the page |
|---|---|---|
| `id` (or `position`) | Number of the row | Yes. Sort. |
| `media_id` | Instagram media ID | No |
| `url` | Link to the post or reel | Yes. Shows the embed. |
| `author` | Instagram user name | Yes. Search. |
| `created_at` | Date and time, `YYYY-MM-DD H:MM:SS` | Yes. Search and sort. |
| `collection` | Name of the collection | Yes. Pills, search. |
| `subcategory` | Name of the subcategory (optional) | Yes. Second row of pills, search. |
| `ranking` (or `favorite`) | Favorite: `1`, `2`, `3` … (optional) | Yes. Favorites are always at the top: 1, then 2, and so on. |
| `status` | For example `ingedeeld`, `ambigu`, `hidden` | Yes. Search. `hidden` removes the row. |
| `caption_first_300` | First 300 characters of the caption | Yes. Search. |
| `thumbnail_text` | Text in the thumbnail | Yes. Search. |
| `likes` | Number of likes | Yes. Sort. |
| `comments` | Number of comments | Yes. Sort. |

Other column names that the page also reads:

| Field | Column names |
|---|---|
| Author | `author`, `user`, `username` |
| Date | `created_at`, `date`, `date_added` |
| Caption | `caption_first_300`, `caption under video`, `caption` |
| Text in video | `thumbnail_text`, `caption_in_video` |
| Tags | `tags` |
| Notes | `own notes`, `notes` |
| URL | `url`. If `url` is empty, the page makes the URL from `reel_id` (and `type`: `p` or `post` for a post). |

NOTE: The search fields and sort fields show only the fields that have data in the sheet.

NOTE: An empty `likes` or `comments` cell is permitted. These posts go to the end of the list when you sort on that column.

## 5. Make a new Google Sheet

WARNING: THE GOOGLE SHEET MUST BE PUBLIC. THE PAGE CAN ONLY READ A PUBLIC SHEET. ANYONE WITH THE LINK CAN READ ALL ROWS, ALSO THE ROWS OF HIDDEN COLLECTIONS (SECTION 9). DO NOT PUT SECRET OR PERSONAL DATA IN THE SHEET.

1. Go to https://sheets.new. Google makes a new, empty sheet.
2. Give the sheet a name, for example `Insta Collections`.
3. Right-click the tab of the worksheet at the bottom.
4. Click **Rename**.
5. Type `Blad1`. Push **Enter**.
6. Click cell A1.
7. Click **File** > **Import** > **Upload**.
8. Select the CSV file from Muse.
9. Select **Replace current sheet**. Click **Import data**.
10. Make sure that row 1 has the column names in section 4.
11. Click **Share** (top right).
12. Below **General access**, select **Anyone with the link**.
13. Make sure that the role is **Viewer**.

    WARNING: Do not select **Editor**. With **Editor**, anyone with the link can change or delete your data.

14. Click **Done**.
15. Copy the URL of the sheet from the address bar. You need it in section 6.

NOTE: Step 9 can rename the worksheet to the name of the CSV file. If this occurs, do steps 3 to 5 again.

## 6. Configure the page

The settings are in `window.INSTACOLL_CONFIG` in `index.html`. Do not change `instacoll.js` for settings.

1. Find the ID of the sheet in the URL. The ID is the part between `/d/` and `/edit`. Example:
   `https://docs.google.com/spreadsheets/d/`**`1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789`**`/edit`
2. Open `index.html` in a text editor.
3. Find `spreadsheetId`.
4. Replace the value with the ID of your sheet.
5. Find `worksheet`.
6. Make sure that the value is the name of your worksheet (`Blad1`).
7. Save the file.
8. Commit and push the file to the `master` branch.
9. Wait approximately 1 minute.
10. Open the page. Make sure that the posts are visible.

To update the data later:

1. Open the sheet.
2. Click cell A1.
3. Import the new CSV file (steps 7 to 10 in section 5).

NOTE: You do not have to change `index.html` when you update the data. The page reads the sheet each time it opens.

## 7. Use the page

### 7.1 Layout

- On a computer, the controls are on the left. The posts are on the right.
- On a phone, the controls are at the top. The posts are below the controls.
- On a phone, the ↑ button moves you back to the controls.

The controls are in three boxes:

1. **Search**
2. **Order of reels**
3. **Collections**

### 7.2 Search for posts

1. Type one or more words in the search field.
2. Select a field in the list next to the search field. Select **All fields** to search in all fields.
3. Wait a moment. The list updates automatically.

NOTE: The search finds posts that contain all words. Put a phrase in double quotes to find the exact phrase, for example `"cacio e pepe"`.

NOTE: The search ignores upper case, lower case and accents.

NOTE: The search looks only in the selected collection. To search in all collections, click **All**, or click **search all collections** above the posts.

To clear the search, click **✕** or push **Esc**.

### 7.3 Change the order of the posts

1. Go to the box **Order of reels**.
2. In the list, select the field: **ID**, **Date**, **Likes** or **Comments**.
3. Click the button next to the list to change the direction.
   - ▲ shows the lowest value first (A–Z, oldest first, fewest first).
   - ▼ shows the highest value first (Z–A, newest first, most first).
4. Move the mouse on the button to see what a click does.

The start order is: favorites first, then the posts with the most likes.

Favorites are the posts with a value in the column `ranking` (or `favorite`): 1, 2, 3 …

- A favorite has a yellow heart 💛 and its ranking above the post.
- A favorite has a thick dark blue border.
- With **Show favorites first** on (default), favorites are at the top: ranking 1, then 2, and so on. Favorites with the same ranking are sorted by most likes, then by ID.
- Clear **Show favorites first** to sort the favorites with the other posts.

NOTE: **Show favorites first** is only visible if the sheet has favorites.

NOTE: Posts without a value for the selected field go to the end of the list.

### 7.4 Select a collection

1. Go to the box **Collections**.
2. Click a pill. The number on the pill is the number of posts.

- **All** shows all posts.
- **No collection** shows the posts without a collection. This pill is only visible if such posts exist.

If the collection has subcategories, a second row of pills shows below **Subcategories**.

1. Click a subcategory pill to see only the posts of that subcategory.
2. Click **All** in the second row to see all posts of the collection.

### 7.5 Change the order of the collections

1. Go to the box **Collections**.
2. Select one of these options:
   - Most posts first (default)
   - Fewest posts first
   - Name A–Z
   - Name Z–A

NOTE: **All** is always the first pill.

## 8. Links (deep links)

The page keeps your choices in the URL. You can copy the URL and share it.

| URL | Result |
|---|---|
| `?coll=vegan` | Opens the collection Vegan |
| `?coll=entries_exits&subcat=bailout` | Opens the subcategory bailout in the collection entries_exits |
| `?Vegan` | Old link. Opens the collection Vegan. |
| `?collection=Vegan` | Old link. Opens the collection Vegan. |
| `?bailout` | Old link. Opens the collection bailout. If there is no such collection, it opens the subcategory bailout. |
| `?coll=unsorted` or `?unsorted` | Opens the posts without a collection |
| `?q=tofu` | Searches for "tofu" |
| `?q=tofu&field=caption` | Searches for "tofu" in the caption only |
| `?sort=likes_desc` | Sorts the posts by most likes |
| `?csort=name_asc` | Sorts the collections A–Z |
| `?fav=0` | Does not show the favorites first |
| `?coll=vegan&q=tofu&sort=likes_desc` | You can combine the parameters |

The page compares names as "slugs". Upper case, lower case, spaces, `&` and `_` are not important. `?coll=Entries%20%26%20exits` and `?coll=entries_exits` open the same collection.

The page changes an old link into the new form (`?coll=…&subcat=…`). Old links continue to work.

Values for `sort`: `id_asc`, `id_desc`, `date_desc`, `date_asc`, `likes_desc`, `likes_asc`, `comments_desc`, `comments_asc`.

Values for `csort`: `count_desc`, `count_asc`, `name_asc`, `name_desc`.

Values for `field`: `collection`, `subcategory`, `author`, `caption`, `screen_text`, `tags`, `notes`, `date`, `status`, `added_by`. The old values `caption_first_300`, `thumbnail_text` and `created_at` also work.

The **QR code** button makes a QR code of the link to the collection and subcategory on the screen.

## 9. Hidden collections

You can hide collections. A hidden collection is not visible on the page, unless the URL has a user name.

To hide collections:

1. Open `index.html` in a text editor.
2. Find `privateCollections`.
3. Add the names of the collections that you want to hide. Use lower case. Example: `["collection a", "collection b"]`.
4. Find `privateUser`.
5. Type a user name of your choice.
6. Save the file.
7. Commit and push the file to the `master` branch.

To show the hidden collections, add `user=<user name>` to the URL. Example:

`https://<your page>/?user=<user name>`

When you click on the page, `user=<user name>` stays in the URL.

Without the user name, the posts of hidden collections are not in **All**, not in the pills and not in the search results.

WARNING: This is not a security function. The page only hides the collections. Anyone can read the user name in `index.html`. The data is still in the public Google Sheet.

## 10. Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| The page shows "Could not reach the sheet — showing demo data". | The page cannot read the sheet. | Make sure that the sheet is shared as **Anyone with the link**. Make sure that `worksheet` is `Blad1`. Make sure that `spreadsheetId` is correct. |
| The page stays empty. | The browser cannot load `instacoll.js`. | Make sure that `instacoll.js` is in the same folder as `index.html`. Push **Ctrl+F5**. |
| A post shows "This post didn't load". | Instagram did not show the embed (private, deleted, or too many requests). | Click **Retry**, or click **Open on Instagram**. |
| **All** shows fewer posts than the sheet has (for example 256). | You opened the file in a preview, for example in the Claude app. The preview stops the large download. | Open https://rcsmit.github.io/instacoll/ in a normal browser. |
| **All** shows fewer posts than the sheet has, also in a normal browser. | Hidden collections are not counted (section 9). Duplicate URLs show only one time. Rows with status `hidden` are removed. | Add `?user=<user name>` to the URL. This is correct operation for duplicates and `hidden` rows. |
| A post shows only a grey box. | Instagram deleted the post, or the account is private. | Do nothing, or set the status of the row to `hidden`. |
| The page shows an old version. | The browser or GitHub Pages uses a cached version. | Wait 10 minutes. Then push **Ctrl+F5** (Windows) or **Cmd+Shift+R** (Mac). |

## 11. Shared code and settings

`instacoll.js` is the code for two pages:

| Page | Settings file | Worksheet |
|---|---|---|
| https://rcsmit.github.io/instacoll/ | `instacoll/index.html` | `Blad1` |
| https://rcsmit.github.io/hs_reels/ | `hs_reels/index.html` | `handstand` |

`hs_reels/index.html` loads `../instacoll/instacoll.js`.

CAUTION: A change in `instacoll.js` changes both pages. Test both pages after a change.

To make a new page with the same code:

1. Make a new folder.
2. Copy `hs_reels/index.html` and `favicon.ico` into the new folder.
3. Change the settings in `window.INSTACOLL_CONFIG`.
4. Make sure that the `<script src="…">` line points to `instacoll.js`, for example `../instacoll/instacoll.js`.

Settings in `window.INSTACOLL_CONFIG`:

| Setting | Default | Description |
|---|---|---|
| `spreadsheetId` | ID of the rcsmit sheet | ID of the Google Sheet |
| `worksheet` | `"Blad1"` | Name of the worksheet (tab) |
| `title` | `"Insta Collections"` | Name at the top of the page |
| `searchScope` | `"collection"` | `"collection"`: the search looks in the selected collection. `"all"`: the search always looks in all collections. |
| `defaultSort` | `"date_desc"` | Start order of the posts. Values: see `sort` in section 8. instacoll uses `"likes_desc"`. |
| `favoritesFirst` | `true` | `true`: favorites are at the top at the start. The user can change this with **Show favorites first**. |
| `defaultChipSort` | `"count_desc"` | Start order of the collection pills. Values: see `csort` in section 8. |
| `cardFields` | `["fav","date","likes","comments","where"]` | Data in the line above each post: `fav` (favorite), `id`, `date`, `likes`, `comments`, `where` (collection / subcategory) |
| `underscoreLabel` | `null` | Text that replaces `_` in names. Example: `" & "` shows `entries_exits` as `entries & exits`. |
| `legacyAliases` | `{}` | Old names for old links. Example: `{"schoulders": ["shoulders", ""]}` |
| `privateCollections` | `[]` | Hidden collections (section 9) |
| `privateUser` | `"rene"` | User name that shows hidden collections (section 9) |
| `sortStorageKey` | `null` | Name to keep the order of the posts in the browser. `null`: the browser does not keep the order. |
| `batchSize` | `20` | Number of posts that the page adds when you scroll down |
| `maxConcurrentEmbeds` | `3` | Maximum number of embeds that load at the same time |

## 12. Related

- Blog post: https://rene-smit.com/sharing-an-instagram-collection-when-instagram-wont-let-you/
- Handstand reels version: https://rcsmit.github.io/hs_reels
- Telegram bot: https://github.com/rcsmit/python_scripts_rcsmit/tree/master/instacollector
