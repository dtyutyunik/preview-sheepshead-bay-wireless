# Sheepshead Bay Wireless: concept preview site

A free concept preview of a one-page website for Sheepshead Bay Wireless, a phone repair shop in Sheepshead Bay, Brooklyn. It shows the owner what their own site could look like. It is not the official site and is not published.

Look: Ink: a clean service-desk notice. White paper, hueless black, Epilogue, hairline ruled lists, one teal used only for "open". The week's hours sit on the first screen.

## Placeholders the owner must fill

Every dashed box or dashed text on the page is a placeholder. Nothing in them is real yet.

- Repair price list: models and prices (no prices were invented).
- What we fix: the real list of repairs (current items are labeled examples).
- Warranty and turnaround: length, coverage, typical repair time.
- "Text a photo for a quote" button: needs a number that takes texts.
- "Book a repair" button: connects to Square, Setmore or another booking app.
- Review cards: the owner's chosen Google reviews (with permission).
- Storefront photo.
- Holiday hours.
- Facebook link in the footer goes to the shop's page (iPhoneiPadiMacRepairsNY).

Real facts used: name, address, phone, hours, Google rating and review count, map location.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Files

- `index.html`: the page, with LocalBusiness (MobilePhoneStore) JSON-LD.
- `styles.css`: page styles. It imports `tokens.css` (colors, fonts, spacing) and `base.css` (resets).
- `main.js`: open now badge and today's hours row, in New York time. The page works without it.
- `robots.txt`: blocks all crawlers while this is a preview. The page also has a noindex meta tag.

## Deploy on GitHub Pages (later, once approved)

1. Fill every placeholder and remove the concept-preview banner and footer line.
2. Remove the `noindex` meta tag and change `robots.txt` to allow crawling.
3. Push this folder to a GitHub repo, then Settings > Pages > Deploy from branch `main`, root folder.
4. Optionally add a custom domain under Pages settings and a canonical tag.

No build step, no frameworks. Only Google Fonts and the Google Maps embed load from outside.
