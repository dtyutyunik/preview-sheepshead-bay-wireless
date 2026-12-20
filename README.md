# Sheepshead Bay Wireless: concept preview site (v3)

A free concept preview of a one-page website for Sheepshead Bay Wireless, a phone repair shop at 1701 Sheepshead Bay Rd, Brooklyn. It shows the owner what their own site could look like. It is not the official site and is not published.

## Look: "Under the blue awning"

Light, clean and local, built from the shop's own storefront: the bright blue awning with the giant white REPAIR word, black storefront frame, silver electronics.

- Palette: awning blue `#1E63C6`, deep navy `#0F2A55`, storefront black `#111318`, white, Apple silver `#D9DCE1`, porcelain `#F3F6FA`.
- Type: Barlow Condensed ExtraBold for the sign lettering (REPAIR, device names, the 4.5 score, footer wordmark) and Manrope for everything else.
- Hero: full-bleed awning blue under a scalloped awning valance, a giant white REPAIR, "iPhone, iPad and iMac.", Call and Directions, and the real 4.5 stars (with a half star) from 101 Google reviews.

## Signature piece: "What's broken? Let's take a look inside."

A 3D phone you can turn (drag, or arrow keys). It is built in code with three.js: cover glass, display, frame, logic board, battery, charging port and back glass are separate parts.

- At rest it sits as an exploded view, with hotspots on the screen, battery and charging port.
- Pick a problem (or a hotspot) and the phone opens toward it: the cracked glass lifts off, the back slides away and the battery lights up, or the phone tips forward and the port slides out.
- The matching row opens with a photo, one question the shop needs answered, and a Call button.
- It is captioned "Illustrative 3D phone, not a real model". There is no model file to download.
- It loads only when the section comes near. Before that, or without WebGL, a placeholder photo shows.
- With reduced motion it does not sway and parts jump straight to place.

Second piece: a before and after slider. One stock photo of a cracked phone, and the same photo retouched (the clean right half mirrored over the cracked corner) to show a repaired screen. It is labeled as an example. It works with a mouse, touch and the keyboard (it is a range input).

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
| gloved-hands-holding-phone.webp | Vitalijus | https://unsplash.com/photos/a-person-in-blue-gloves-holding-a-cell-phone-y2QUqmEzjzA |
| broken-phone-in-hand.webp | Joseph Sharp | https://unsplash.com/photos/a-person-holding-a-broken-iphone-in-their-hand-veX5rbTX-sg |
| technician-fixing-phone.webp | max bushuev | https://unsplash.com/photos/person-fixing-phone-U46ib4fUniY |
| broken-phone-table.webp | Greg Rosenke | https://unsplash.com/photos/a-broken-cell-phone-sitting-on-top-of-a-white-table-FD8TFvky9A8 |
| cracked-phone-white.webp and cracked-phone-white-repaired.webp (retouched) | Dong Xu | https://unsplash.com/photos/a-cell-phone-with-a-broken-screen-on-a-white-background-uK1NDNxktho |
| phone-internals-open.webp, phone-components-exposed.webp | Sandeep | https://unsplash.com/photos/disassembled-smartphone-revealing-internal-electronic-components-l1uzgDexxd4 and https://unsplash.com/photos/a-disassembled-smartphone-with-its-internal-components-exposed-x243E3Re1Q4 |

The 3D phone is made in code for this page (no third-party model).

## Stack

No build step. Plain `index.html`, `css/styles.css`, `js/main.js`, `js/repair-view.js`.

- From jsDelivr through an importmap: three.js 0.170 (only for the 3D phone, loaded when near), GSAP 3.13 with ScrollTrigger, Lenis 1.3 (desktop only).
- Google Fonts: Barlow Condensed and Manrope. Google Maps embed in full color.
- Without JavaScript the page still has every fact, the hours, the map and the call buttons.
- Phones get a lighter version: no smooth scrolling, no idle sway on the 3D phone, lower pixel ratio, and a sticky Call and Directions bar that appears once the hero buttons scroll away.
- Open now and today's hours use New York time.
- Link straight to one problem with `?issue=screen`, `?issue=battery` or `?issue=port`.

## Preview locally

Run `python3 -m http.server 8000` in this folder and visit http://localhost:8000 (the 3D module needs a server, not a file:// page).

## Deploy on GitHub Pages (later, once approved)

1. Fill every placeholder and remove the concept-preview banner and footer line.
2. Remove the `noindex` meta tag and change `robots.txt` to allow crawling.
3. Push this folder to a GitHub repo, then Settings > Pages > Deploy from branch `main`, root folder.
