# disar.be, version 4

## Files

| File | Function |
|---|---|
| `index.html` | The website |
| `texts.json` | All text that the reader sees |
| `booth.json` | The booth drawing on `index.html` |
| `edit.html` | The editor for `texts.json`, `booth.json` and `rider.json` |
| `rider-edit.html` | The editor for the booth and the rider. `edit.html` shows it |
| `gear.json` | The drawings of the DJ equipment |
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

## Change the text

1. Open `edit.html` on the website.
2. Change the text. The preview shows the result.
3. Click `texts.json opslaan`.
4. Copy `texts.json` to the web server, into the same folder as `index.html`.

- `edit.html` cannot change the website itself. Only a person with access to the web server can do that.
- To make a link, write `[text](https://address)`.
- To hide a text, make the field empty.
- The titles of the mixes come from YouTube.
- If you change `page.title` or `page.description`, also change them at the top of `index.html`. WhatsApp and Facebook read them only there.

## Change the rider page

1. Open `edit.html` on the website.
2. Click `Riderpagina`.
3. Drag the equipment to the correct position. Click a name to add equipment.
4. Click a text to change it.
5. Click `English` or `Nederlands` to change the other language.
6. Click `Opslaan`.
7. Copy `rider.json` to the web server, into the same folder as `rider.html`.

## Change the booth drawing on the home page

The home page and the rider page each have their own booth drawing. A change to one does not change the other.

1. Open `edit.html` on the website.
2. Click `Booth op startpagina`.
3. Drag the equipment to the correct position. Click a name to add equipment.
4. To copy the booth of the rider, click `Zelfde als de rider`.
5. Click `Opslaan`.
6. Copy `booth.json` to the web server, into the same folder as `index.html`.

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
