# Rustic Home Innovations

Public website for [Rustic Home Innovations](https://www.facebook.com/RusticInnovationsInc), a Roanoke Valley contractor specializing in kitchens, bathrooms, decks, porches, additions, whole-home remodels, framing, electrical, and HVAC.

Live site: https://victor46.github.io/rustic-home-innovations/

## What this site includes

- Services taken from the public Facebook about text, posts, albums, and reviews
- Featured recent work from 2026 (open-concept kitchen, whole-home exterior, sage kitchen and laundry, baths)
- Case studies, process, services, gallery, reviews, and a free-estimate page
- Gallery of project photos reused from the public Facebook page
- Previous work: additions, custom-home framing, furniture, decks, and systems
- Official Facebook Page plugin so new posts appear on the site automatically
- Click-to-call, email, and a mailto estimate form that never hits a server

## Deploy

The site lives at the repository root on `main` as a multi-page static site (home, work, project case studies, services, process, gallery, about, reviews, contact). GitHub Pages deploys from `main` `/`, so every push to `main` republishes automatically.

## Security

This is a static site with no backend, cookies, or third-party JavaScript.

- Content-Security-Policy blocks inline script, remote scripts, `eval`, and unexpected connections
- The only framed origin is `https://www.facebook.com` (the official Page plugin)
- The Facebook iframe is sandboxed; the plugin still needs `allow-scripts` and `allow-same-origin` to render
- Images are hosted locally (no Facebook CDN hotlinking)
- The estimate form never posts data: it only opens a `mailto:` draft after validation, header-injection stripping, and a honeypot
- Lightbox image URLs must match `images/<safe-filename>`
- External links use `rel="noopener noreferrer"`

GitHub Pages cannot set HTTP security headers such as `X-Frame-Options`. The CSP meta tag covers the browser-side controls that static hosting allows.

## Local preview

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open http://127.0.0.1:8080/
