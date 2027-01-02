# CLAUDE.md

## Git
- ALWAYS commit and push to `master`. Never to `main`.
- Never create feature branches or pull requests. Commit directly to `master`.
- If a `main` branch exists or is checked out, switch to `master` before committing.

## Repo structure
- Each project is its own folder with `index.html` + `favicon.ico`, served at https://rcsmit.github.io/<folder>.
- The start page (`index.html`) builds its project list from `items.csv` (columns: `category,directory,description,created`).
  - New project? Add a row to `items.csv` in an existing category.
    If it is not clear which category fits, ask René before adding the row. Don't guess, and don't create a new category without asking.
    Fill `created` with the date the folder was first added (`YYYY-MM-DD`, today for a new project). It is not shown on the start page or in the README.
  - Put a description in double quotes if it contains a comma, otherwise the text after the comma is lost.
  - Folders that are not in `items.csv` show up as "Uncategorized", unless they are listed in `EXCLUDE_DIRS` in `index.html`.
    Folders in `EXCLUDE_DIRS` are hidden on purpose: don't add them to `items.csv`.
  - `README.md` is generated from `items.csv`. Keep it up to date yourself: whenever you add, change or remove a project
    (in `items.csv` or as a folder), run `python generate_readme.py` and commit `README.md` in the same commit.
    Never ask René to do this.
- `menu/` is the shared engine for restaurant menus (manual: `menu/README.md`). `goodsouls/`, `downtown/` and `reform/` use it: test all of them after a change in `menu/`.
  Their `config.js` is encrypted with `menu/lock.html`. Never commit an open copy or the password.
- Don't edit old versions or backups (`*_oud`, `*_v1`, `*_v2`, `rome_`, `index_.html`, `* - Copy.html`) unless asked.
- Don't change `evgeny/`, `luiza/`, `frank/` unless asked.

## HTML rules
- Single self-contained file per page (HTML + CSS + JS), no build step.
- Always in `<head>`: `<link rel="icon" type="image/x-icon" href="favicon.ico">`
- Top of every file: `const version = "yyyymmdd-hhmmss";` (current datetime). Never show it in the UI.
- Plotly: load from `https://cdn.plot.ly/plotly-2.35.2.min.js`. Never inline Plotly.
- Avoid green in designs.
- Horizontal scrolling (for example a category row): always add left and right arrow buttons.
- Deliver complete, working code: no placeholders, no "rest stays the same".
- Check for console errors before finishing.
- New pages, tools and projects: add one small, unobtrusive link with the word `Legal` (footer, info box or about section).
  - Own tools and pages (for visitors): `Legal` → `https://rcsmit.github.io/legal/` (opens the visitor page by default)
  - Client projects (work made for a client): `Legal` → `https://rcsmit.github.io/legal/#terms`
  - Do not add this link to existing pages unless asked (it can break their layout).
