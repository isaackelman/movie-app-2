# Elite Habitats website source

Astro site. `npm ci && npx astro build` writes the site to `dist/`.

`elite-habitats.html` at the repo root is the whole built site packed into one
file that opens offline (photos and fonts embedded). To rebuild it:

```
python3 tools/fetch_photos.py dist                       # download/compress photos (needs images.unsplash.com)
python3 tools/build_single.py dist ../elite-habitats.html
```

`build_single.py` expects `imgs/` (from `fetch_photos.py`) next to it.

Fonts: Agrandir in `public/fonts/` is licensed for personal use only. Buy a
commercial licence from Pangram Pangram before the site goes live.
