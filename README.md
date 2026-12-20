# Sheepshead Bay Wireless: concept preview site (v3)

A free concept preview of a one-page website for Sheepshead Bay Wireless, a phone repair shop at 1701 Sheepshead Bay Rd, Brooklyn. It shows the owner what their own site could look like. It is not the official site and is not published.

## Look (v4, 2026-12-20 fix round)

GPT's v3 layout won the blind review; this version keeps it and adds the best parts of Claude's v3.

- Palette: awning blue `#1E63C6`, deep navy `#0F2A55`, white, silver lines. Type: Barlow Condensed for the REPAIR sign and the 4.5 score, Manrope for everything else.
- Hero: the shop's scalloped blue awning across the top, a giant white REPAIR sized to fit its column, Call and Directions, and a photo carousel with navy chevron buttons and a 1 / 3 counter.
- "What's wrong with your phone?": three example problems linked to a 3D phone built in code with three.js. Picking a problem (or a hotspot) opens the phone toward the screen, battery or charging port. It loads only near the section; before that, or without WebGL, a placeholder photo shows. Captioned "Illustrative 3D phone, not a real model".
- Before and after slider: one stock photo of a cracked phone, and the same photo retouched (the clean right half mirrored over the cracked corner) to show a repaired screen. Labeled as an example. Works with mouse, touch and keyboard (a range input).
- Reviews: the real 4.5 score with a half star, a link to all 101 Google reviews, and two review cards for the owner to fill.
- Visit: a small REPAIR awning sign, address, phone, weekly hours with today highlighted, and a full-color Google map with its pin (a styled "Open in Google Maps" card sits underneath in case the map does not load).
- Phones: a sticky Call and Directions bar that appears only after the hero buttons scroll away.

## Placeholders the owner must fill

- Prices for each repair (none were invented). Rows say "Call for a quote".
- The real list of repairs per device. The ones shown are labeled examples.
- Two review cards: the owner's chosen Google reviews, with permission.
- A storefront photo and real repair photos to replace the stock ones.
- Holiday hours.

Real facts used: name, address, phone, email, hours, Google rating and review count, map location, the Facebook page, and the devices in the Facebook page name (iPhone, iPad, iMac).

## Photo and 3D credits

All photos are stock placeholder photos from Unsplash (Unsplash License, free for commercial use). Each one is labeled "Placeholder photo" on the page. None show the real shop.

| File | Author | Source |
|---|---|---|
| gloved-hands-holding-phone.jpg | Vitalijus | https://unsplash.com/photos/a-person-in-blue-gloves-holding-a-cell-phone-y2QUqmEzjzA |
| broken-phone-in-hand.jpg | Joseph Sharp | https://unsplash.com/photos/a-person-holding-a-broken-iphone-in-their-hand-veX5rbTX-sg |
| technician-fixing-phone.jpg | max bushuev | https://unsplash.com/photos/person-fixing-phone-U46ib4fUniY |
| broken-phone-table.jpg | Greg Rosenke | https://unsplash.com/photos/a-broken-cell-phone-sitting-on-top-of-a-white-table-FD8TFvky9A8 |
| cracked-phone-white.webp and cracked-phone-white-repaired.webp (retouched) | Dong Xu | https://unsplash.com/photos/a-cell-phone-with-a-broken-screen-on-a-white-background-uK1NDNxktho |
| phone-parts-removed.jpg | KAT | https://unsplash.com/photos/a-close-up-of-a-cell-phone-with-parts-removed-YPj0Mi7aQtY |
| phone-internals-open.jpg, phone-components-exposed.jpg | Sandeep | https://unsplash.com/photos/disassembled-smartphone-revealing-internal-electronic-components-l1uzgDexxd4 and https://unsplash.com/photos/a-disassembled-smartphone-with-its-internal-components-exposed-x243E3Re1Q4 |

The 3D phone is made in code for this page (no third-party model).

## Stack

No build step. Plain `index.html`, `styles.css`, `main.js`, and `js/repair-view.js` (the 3D phone).

- From jsDelivr: three.js 0.170 through an importmap (only for the 3D phone, loaded when near), and on desktop GSAP 3.13 with ScrollTrigger and Lenis.
- Google Fonts: Barlow Condensed and Manrope. Google Maps embed in full color.
- Without JavaScript the page still has every fact, the hours, the map and the call buttons.
- Open now and today's hours use New York time.
- Link straight to one problem with `?issue=screen`, `?issue=battery` or `?issue=port`.

## Preview locally

Run `python3 -m http.server 8000` in this folder and visit http://localhost:8000 (the 3D module needs a server, not a file:// page).

## Deploy on GitHub Pages (later, once approved)

1. Fill every placeholder and remove the concept-preview banner and footer line.
2. Remove the `noindex` meta tag and change `robots.txt` to allow crawling.
3. Push this folder to a GitHub repo, then Settings > Pages > Deploy from branch `main`, root folder.
