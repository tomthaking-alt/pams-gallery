# Pam's Gallery — itsamepameo.com

Pam is an artist; this repo is her portfolio and shop: a walk-around 3D world in the surreal spirit of her paintings (a hall
that twists like a corkscrew, glossy mirror floors, a room made of sky), in the manner of pamsaviary.com, with King George the
pigeon as guide.
It's her "dream job" site, so polish matters. She is not a developer: explain things in plain English,
give a time estimate before longer jobs, and send a short progress report when each piece goes live.

## How the repo works

- **Live files (repo root)** are what Vercel serves: `index.html`, `api/app.js` (one serverless function),
  `lib/` (pictures, three.js), `ar/` (3D models for phones' AR viewers), `vercel.json`, `sw.js`, `offline.html`,
  `manifest.webmanifest`, icons, `robots.txt`, `404.html`.
  **Never edit `index.html` or `api/app.js` by hand.** They are build output, and `index.html` carries
  security-policy hashes of its scripts, so any hand edit breaks the page.
- **Source** lives in `dev/` (excluded from the live site by `.vercelignore`):
  - `dev/src/House of Pam.html`: the site (markup, styles, pages, shop, dashboard, the site's words). Edit this.
  - `dev/src/world/*.js`: the 3D world, joined in name order into the page (inside `boot3D()`, at the `/*__WORLD__*/` marker).
    The first file's opening comment explains how it works; in short: `30-plan.js` decides which rooms exist and where each
    painting hangs (from Pam's catalogue, so it grows by itself), `40-build.js` draws the rooms on a straight "ribbon",
    `20-path.js` bends and twists the ribbon on to the real path, `50-render.js` draws it (three.js), `60-walk.js` is walking,
    looking, the map and tours, `70-ui.js` is the price bar, King George and start-up. Edit these.
  - `dev/api/app.src.js`: the server (catalogue, enquiries, bids, accounts, emails, analytics, painting pages). Edit this.
  - `dev/api/pages.reference.js`: an older standalone copy of the page-rendering code, for reference only (already merged into app.src.js).
  - `dev/build/`: build steps (`mkworld.py` puts the world and three.js into the page. `split4.py` moves pictures into `lib/`,
    adding watermarks and EXIF copyright. `fill4.py` puts the built-in catalogue into the server. `webp.py`, `sharecard.py`.
    `csp.py` script hashes, always last).
  - `dev/test/`: local server, pretend database and tests.
  - Run by hand, not by build.sh: `python3 dev/build/armodel.py --all api/app.js lib ar` (the phones' AR models, `ar/p1…p15`,
    from the built-in paintings) and `dev/build/statue.py` (Pam's two clay figures).
  - The earlier gallery (the Greek hall in ink, painted, clay and dream looks, with its own 3D engine) is in the git history
    up to commit `138c1aa` on `main`.

## Build, test, publish

```bash
bash dev/build.sh                                  # rebuilds index.html, api/app.js, new lib/ pictures
python3 dev/test/mockredis.py 8793 &               # pretend Upstash database (in memory)
node dev/test/devserver.js &                       # local site on http://localhost:8794 (same rewrites as vercel.json)
node dev/test/api3.js && node dev/test/demo.js     # once per fresh database: test accounts + demo catalogue
node dev/test/sec5.js; node dev/test/p3api.js; node dev/test/p4api.js; node dev/test/p3mail.js; node dev/test/antest.js
python3 dev/test/ui/world.py                       # the world itself, on a computer-sized and a phone-sized screen (a few minutes)
git add -A && git commit -m "…" && git push        # Vercel publishes main automatically
```

- Needs python3 with Pillow, and node 18+. The UI tests in `dev/test/ui/` use Python Playwright with Chromium and take a few
  minutes each, because the 3D is slow in software rendering. `world.py` is the one that covers the world; the older ones
  cover the dashboard and members' pages, and some of them predate the vintage frames (they look for frame names that no
  longer exist).
- In the test copy (`/lab/dbg.html`) and on the live site, `window.__world` helps with checks: `state()`, `go(stop)`,
  `set({x,z,yaw,pitch})`, `draw()`, `info()`. `?q=low` / `?q=high` fix the graphics quality; `?debug` reports shader errors.
- The share card and watermarks use the fonts Lora Italic and Inter. Their paths are hard-coded in `dev/build/sharecard.py`
  and `dev/build/wmlib.py` (Linux paths). Point them at local copies if those steps fail.
- Test logins (pretend database only): owner `pts98@hotmail.co.uk` / `testpass123`; member `bob@example.com` / `bobpass123`.
- The tests hit rate limits if run repeatedly. Restart the pretend database, or delete the `rl:*` keys, between runs.
- The page's own scripts run under a strict Content-Security-Policy (meta tag, built by `csp.py`). Inline scripts must be
  in the source before the build. No `eval`, no external scripts except Google sign-in.
- After publishing, check the live site with no console errors, and check that `/works`, `/art/<slug>` and `/sitemap.xml` return 200.

## Settings that live outside the code (Vercel → Project → Settings → Environment Variables; Pam adds these herself)

- `KV_REST_API_URL`, `KV_REST_API_TOKEN`: Upstash Redis (already set).
- `RESEND_API_KEY`, `MAIL_FROM`: email. **Not set yet.** Until it is, the site sends no buyer confirmations,
  sign-up confirmations or members' "new work" emails, and enquiries appear only in the dashboard.
- `STRIPE_SECRET_KEY`: card payment links (not set yet). `GOOGLE_CLIENT_ID`: Google sign-in. `SESSION_SECRET`: optional.
- Never put keys, passwords or tokens in the code or in chat. Pam enters them in Vercel herself.

## Things to keep true

- The owner is `pts98@hotmail.co.uk`. Owner-only actions are checked on the server (`owner(req)`).
- No discounts, loyalty points or charity mentions (Pam removed them). The members' perks are early access to new
  work and a signed print for completing a collection.
- Never invent facts about Pam or her work, such as sizes, prices, exhibitions, press, testimonials or buyer promises.
  Use clearly marked `[PLACEHOLDERS]` and let her fill them in. The buying details (delivery, returns, certificate)
  come from Dashboard → Settings → Buying & delivery.
- Privacy: visitor analytics are cookieless and store nothing on visitors' devices. Keep the Privacy page (`/privacy`,
  rendered in app.src.js) in step with anything new that's collected.
- Accessibility: real buttons and labels, keyboard support, `prefers-reduced-motion` respected, text contrast ≥ 4.5:1.
- Frames: every frame is vintage (Pam's choice, November 2026), and each built-in painting has one made to suit it. The fifteen
  styles are in `frameStyle()` in `dev/src/world/10-frames.js` (a moulding cross-section carried round the picture by `sweep()`,
  plus carving); which painting gets which is `FRDEF`, in the master page and in `app.src.js` (which also draws each frame as a
  ring on the plain pages). 'View on your wall' builds the same frames through `window.__frame3`. Nothing may ever cover part of
  a painting. The two playful clay frames are retired (`CLAYFRAMES`), and the phones' AR models still carry the earlier plain
  gilt frame.
- The world (December 2026, Pam's brief: "like pamsaviary.com", surreal, a trippy twisting hallway, a faintly mirrored floor,
  keep King George and every shop feature):
  - Paintings are shown in their true colours: no room light, glow or tint is ever applied to a painting.
  - The Twisting Hall turns only between paintings; where a painting hangs the hall is level and still.
  - Visitors who ask their device for less motion get a hall that doesn't twist or wind, walks that arrive at once, and no
    drifting or flickering. Keep that true for anything new that moves.
  - Everything can be reached without walking: Walk for me, the Map, previous/next, and King George's tour. Keep it so.
  - The little hidden eyes are only a game: no prize, discount or sign-up may ever be attached to them.
  - A new room kind needs: an entry in `KINDS` and `ROOMS` (30-plan.js), a builder in `BUILDERS` (40-build.js), its air in
    `AIR` (60-walk.js) and a panel colour in `SLABS` (50-render.js).
