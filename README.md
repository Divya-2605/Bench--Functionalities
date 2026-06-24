# Talent on Bench

A simple, single-page web app for viewing bench/talent data. Upload an Excel or CSV
sheet and every associate is shown as a card, with search, Excel export, and image download.

It is a **100% client-side static app** — there is no backend. The uploaded spreadsheet is
parsed entirely in the browser and never sent to any server.

## Files

| File          | Purpose                                              |
|---------------|------------------------------------------------------|
| `index.html`  | Page structure + CDN library links (entry point)     |
| `styles.css`  | All styling                                          |
| `app.js`      | All logic: upload, parse, render, Excel/image export |

## Run locally

Any static server works. For example:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/index.html>. Or simply open `index.html` in a browser.

> An internet connection is required: the `xlsx` and `html2canvas` libraries load from a CDN.

## Expected spreadsheet columns

`Name`, `Role with Experience`, `Contact details`, `Key Skills & Expertise`
(a `Recent Project` section is shown if those columns exist). Column names are matched
flexibly — see the "How your columns were matched" panel in the app after uploading.

## Features

- Cards rendered from the uploaded sheet (first 8 of the filtered list)
- Live search by name, skill, location, designation
- **Export to Excel** — re-export the current (filtered) list
- **Download image** — save the whole board as a PNG, or any single card via its download button
