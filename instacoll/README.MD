# Insta Collections — Manual

<!-- version = "20261213-142500" -->

Live page: https://rcsmit.github.io/instacoll/

This manual uses ASD-STE100 Simplified Technical English.

## 1. Description

Insta Collections is a web page. It shows Instagram posts and reels from a Google Sheet.

- The page is one file: `index.html`.
- The page reads the data from the Google Sheet each time it opens.
- The page groups the posts by collection.
- You can search the posts.
- You can sort the posts by date, likes or comments.
- You can sort the collections by number of posts or by name.

## 2. Overview of the process

1. Muse reads your saved posts on Instagram.
2. Muse puts the posts into collections.
3. Muse makes a CSV file with one row for each post.
4. You put the CSV data in the Google Sheet.
5. The page reads the Google Sheet and shows the posts.

## 3. Make the CSV file with Muse

### 3.1 Prompts

Give these instructions to Muse. The original prompts were in Dutch. The English text is below each prompt.

| Dutch (original) | English |
|---|---|
| Organiseer mijn opgeslagen posts op instagram | Organize my saved posts on Instagram. |
| Maak een nieuwe verzameling als je dat goed lijkt | Make a new collection when you think that it is necessary. |
| Geef me bij elke 250 een voortgangsupdate x/totaal. Geef ook eta | After each 250 posts, give a progress update as x/total. Also give the estimated time to completion. |
| Kan je ook alle urls in een csv zetten? en positie, URL, auteur, datum, collectie en status | Put all URLs in a CSV file. Add the position, URL, author, date, collection and status. |
| Kan je ook de tekst in de thumbnail en eerste 300 tekens vd caption erin zetten? En is het aantal views en comments ook op te nemen in de kolommen? | Also add the text in the thumbnail and the first 300 characters of the caption. Also add the number of views and comments as columns. |

NOTE: The current CSV has a `likes` column, not a `views` column. The page uses `likes`.

### 3.2 Procedure

1. Open Muse.
2. Give the prompts in 3.1 to Muse, one at a time.
3. Wait for the progress updates. Each update shows x/total and the estimated time.
4. Download the CSV file when Muse is ready.
5. Open the CSV file.
6. Make sure that the first row has the column names in section 4.

CAUTION: Muse uses your Instagram account. Many requests in a short time can cause a temporary block (error 429, "try again later"). If this occurs, stop. Continue later.

## 4. Columns

The first row of the sheet must have these column names. The names are case-sensitive.

| Column | Contents | Used by the page |
|---|---|---|
| `id` (or `position`) | Number of the row | No |
| `media_id` | Instagram media ID | No |
| `url` | Link to the post or reel | Yes. Shows the embed. |
| `author` | Instagram user name | Yes. Search. |
| `created_at` | Date and time, `YYYY-MM-DD H:MM:SS` | Yes. Search and sort. |
| `collection` | Name of the collection | Yes. Pills, search. |
| `status` | For example `ingedeeld`, `ambigu`, `hidden` | Yes. Search. `hidden` removes the row. |
| `caption_first_300` | First 300 characters of the caption | Yes. Search. |
| `thumbnail_text` | Text in the thumbnail | Yes. Search. |
| `likes` | Number of likes | Yes. Sort. |
| `comments` | Number of comments | Yes. Sort. |

NOTE: An empty `likes` or `comments` cell is permitted. These posts go to the end of the list when you sort on that column.

## 5. Put the data in the Google Sheet

1. Open the Google Sheet:
   https://docs.google.com/spreadsheets/d/1VxN3uBwHLji9Eig8YA7DJs9cVBWN2QIV74no16lb8fY/
2. Open the worksheet `Blad1`.
3. Delete the old data.
4. Paste the CSV data into cell A1.
5. Make sure that row 1 has the column names.
6. Click **Share**.
7. Set **General access** to **Anyone with the link** and **Viewer**.

WARNING: The sheet is public. Anyone with the link can read all rows, also the rows of private collections. Do not put secret data in the sheet.

## 6. Configure the page

Do this procedure only if you use a different sheet or worksheet.

1. Open `index.html` in a text editor.
2. Find `const SPREADSHEET_ID`.
3. Replace the value with the ID of your sheet. The ID is the part of the sheet URL between `/d/` and `/edit`.
4. Find `const WORKSHEET_NAME`.
5. Replace the value with the name of your worksheet.
6. Save the file.
7. Commit and push the file to the `master` branch.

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
2. Select one of these options:
   - Newest first (default)
   - Oldest first
   - Most likes
   - Fewest likes
   - Most comments
   - Fewest comments

### 7.4 Select a collection

1. Go to the box **Collections**.
2. Click a pill. The number on the pill is the number of posts.

- **All** shows all posts.
- **No collection** shows the posts without a collection. This pill is only visible if such posts exist.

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
| `?Vegan` | Opens the collection Vegan |
| `?collection=Vegan` | Opens the collection Vegan |
| `?unsorted` | Opens the posts without a collection |
| `?q=tofu` | Searches for "tofu" |
| `?q=tofu&field=caption_first_300` | Searches for "tofu" in the caption only |
| `?sort=likes_desc` | Sorts the posts by most likes |
| `?csort=name_asc` | Sorts the collections A–Z |
| `?Vegan&q=tofu&sort=likes_desc` | You can combine the parameters |

Values for `sort`: `date_desc`, `date_asc`, `likes_desc`, `likes_asc`, `comments_desc`, `comments_asc`.

Values for `csort`: `count_desc`, `count_asc`, `name_asc`, `name_desc`.

Values for `field`: `author`, `created_at`, `collection`, `status`, `caption_first_300`, `thumbnail_text`.

## 9. Private collections

Some collections are not visible by default:

- Plastic surgery
- Bikini
- Beauty
- Bra fitting

To show these collections, add `user=rene` to the URL. Example:

https://rcsmit.github.io/instacoll/?user=rene

When you click on the page, `user=rene` stays in the URL.

To change the list of private collections:

1. Open `index.html` in a text editor.
2. Find `const PRIVATE_COLLECTIONS`.
3. Add or remove collection names. Use lower case.
4. Save the file.
5. Commit and push the file to the `master` branch.

WARNING: This is not a security function. The page only hides the collections. The data is still in the public Google Sheet.

## 10. Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| The page shows "Could not reach the sheet — showing demo data". | The page cannot read the sheet. | Make sure that the sheet is shared as **Anyone with the link**. Make sure that the worksheet name is `Blad1`. |
| **All** shows fewer posts than the sheet has (for example 256). | You opened the file in a preview, for example in the Claude app. The preview stops the large download. | Open https://rcsmit.github.io/instacoll/ in a normal browser. |
| **All** shows fewer posts than the sheet has, also in a normal browser. | Private collections are hidden. Duplicate URLs show only one time. Rows with status `hidden` are removed. | Add `?user=rene` to the URL. This is correct operation for duplicates and `hidden` rows. |
| A post shows only a grey box. | Instagram deleted the post, or the account is private. | Do nothing, or set the status of the row to `hidden`. |
| The page shows an old version. | The browser or GitHub Pages uses a cached version. | Wait 10 minutes. Then push **Ctrl+F5** (Windows) or **Cmd+Shift+R** (Mac). |

## 11. Related

- Blog post: https://rene-smit.com/sharing-an-instagram-collection-when-instagram-wont-let-you/
- Handstand reels version: https://rcsmit.github.io/hs_reels
- Telegram bot: https://github.com/rcsmit/python_scripts_rcsmit/tree/master/instacollector
