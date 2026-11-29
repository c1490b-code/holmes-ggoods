# Holmes G.Goods

Everyday general goods (snacks, drinks, household, personal care, tech, hardware) delivered around **Antioch, CA** and nearby East Contra Costa County.

## What's here
- `index.html`, `styles.css`, `app.js`: a static storefront with a product grid, category filters, a cart saved in the browser, and totals with tax and delivery.
- `data/area.json`: the delivery area. ZIPs 94531 and 94509 (Antioch, free), 94561 (Oakley), 94565 (Pittsburg / Bay Point), 94513 (Brentwood), plus the free-delivery threshold and sales tax rate.
- `data/products.json`: the catalog. Edit it to change items and prices.

## Run it
It loads JSON with `fetch`, so serve the folder rather than opening the file directly:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Publish free with GitHub Pages
Repo Settings → Pages → Source: Deploy from a branch → `main` / root. The site goes live at `https://c1490b-code.github.io/holmes-ggoods/`.

## Next steps
- Wire up checkout (Stripe Payment Links or a Shopify Buy Button).
- Add product photos.
- Adjust delivery fees and ZIPs in `data/area.json`.
