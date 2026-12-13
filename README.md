# Cozy Minimalist Studio — global hub

A static site with two parts: a free **Korea travel budget estimator** (English / 繁體中文) on `/`, and a **Gumroad showcase** of digital goods on `/store/`.

No build step, no framework, no server, no third-party scripts. The files in this repository are the site.

- `/` — budget calculator in KRW, USD and TWD, language toggle, illustrated hero
- `/store/` — all products for sale, FAQ, partner slots
- `/404.html`, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`

```
index.html              calculator + product preview + partner slots
store/index.html        full catalogue + FAQ
assets/css/style.css    design system (light / dark)
assets/js/i18n.js       English · Traditional Chinese strings
assets/js/app.js        language switch, product & partner cards
assets/js/budget.js     calculator logic and form
assets/img/             hero, product covers, OG images, icons
data/products.json      product catalogue  ← edit this to change the store
data/partners.json      partner slots (url null → "coming soon")
```

## Adding or publishing a product

Edit `data/products.json`:

- not on sale yet: `"status": "soon"`, `"price": null`, `"url": null` → shows as "In the works"
- on sale: `"status": "live"`, `"price": 7.99`, `"url": "https://asiana7.gumroad.com/l/..."` → shows a buy button
- each product needs an image at `assets/img/<image>.webp` and `.jpg`
- every string (`title`, `summary`, `details`, `category`) needs both `en` and `zh`

Hosted with GitHub Pages from the `main` branch root. Payments are handled entirely by Gumroad — this site never sees card details.
