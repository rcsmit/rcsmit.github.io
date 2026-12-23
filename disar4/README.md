# disar.be, version 4

## Files

| File | Function |
|---|---|
| `index.html` | The website |
| `rider.html`, `rider.json` | The rider page and its text |
| `mixes.php` | Gets the mixes and their pictures from YouTube |
| `mixes.json`, `thumbs/` | The mixes and the pictures. `mixes.php` writes them |
| `favicon.ico`, `apple-touch-icon.png` | Icons |

## Install the website

CAUTION: Make a copy of the old website first.

1. Copy all files and the folder `thumbs` to the web server.
2. Give PHP write permission for the website folder and for `thumbs`.
3. Open `https://disar.be/mixes.php` in a browser.
4. Make sure that you see a list of mixes.
5. Make sure that the file `thumbs/state.json` exists. If it does not exist, PHP has no write permission.

## How the mixes stay up to date

- `mixes.php` reads the playlists SUNSETS and AFTER DARK.
- It contacts YouTube a maximum of one time per hour. A failure also counts.
- It starts when a person visits the website.
- The title in YouTube must contain a number such as `2026.08`. The website puts the highest number first.
- If you change a picture in YouTube, the website gets the new picture at the next update.
- The website shows the first 15 videos of each playlist. Keep the newest video at the top of the playlist.

To update without visitors, add this line to cron:

`7 * * * * php /path/to/website/mixes.php`

## If YouTube does not answer

The website keeps the last list and the last pictures. No action is necessary.
