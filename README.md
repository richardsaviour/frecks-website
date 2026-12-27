# Frecks — campus tickets

The new Frecks website: find campus events, pick a ticket, pay with Paystack, get scanned at the gate.

Static site (HTML, CSS, JS, no build step), made for GitHub Pages. Mobile first, light and dark themes.

## Pages
- `index.html`: home: "Be there." hero, swipeable ticket stack, live split-flap board, events with filters, categories, how it works, organiser pitch.
- `event.html?e=<id>`: event page: details, countdown, ticket tiers, quantity, checkout sheet, ticket pass with QR code.
- `credits.html`: credits and licences.

## Where things live
- `assets/js/events.js`: **sample** events, categories, campuses, and the Paystack *public* key (empty). This file gets replaced by the backend later.
- `assets/js/app.js`: shared UI. `assets/js/event.js`: event page and checkout.
- `assets/css/frecks.css`: all styles. `assets/brand.svg`: logo sprite.
- `assets/img/`: event posters. `assets/video/crowd.mp4`: hero film.

## Still to come
- Backend + admin dashboard (events, orders, check-in scanning, payouts).
- Server-side Paystack verification before a ticket is issued.
- Real event photos or flyers to replace the sample posters.

Never put the Paystack **secret** key in this repo.
