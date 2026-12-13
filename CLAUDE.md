# Pam's Gallery — itsamepameo.com

Pam is an artist; this repo is her portfolio and shop: a walk-around 3D world in the surreal spirit of her paintings (a hall
that twists like a corkscrew, glossy mirror floors, a room made of sky), in the manner of pamsaviary.com, with King George the
pigeon as guide: he welcomes visitors to the realm of "Pameo" in a spoken voice, teaches the controls, and (once Pam adds an AI
key) answers their questions.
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
    `20-path.js` bends and twists the ribbon on to the real path, `50-render.js` draws it (three.js) and hangs the paintings,
    `60-walk.js` is walking, looking and the keys, `62-stick.js` the joystick, `64-show.js` the showcase (the cut-scene when you
    walk past a painting), `66-voice.js` King George's voice and the microphone, `70-ui.js` the price bar, King George (welcome,
    tours, questions), the map and the hidden eyes, `90-start.js` start-up. Edit these. These files are mostly long one-line
    functions: never add a `//` comment in the middle of a line (it swallows the rest of the line), only at its very end.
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
node dev/test/george.js                            # King George's questions, against a pretend AI (no key, no cost)
node dev/test/path.js                              # the winding and twisting halls stay straight where paintings hang (no browser, seconds)
python3 dev/test/ui/world.py                       # the world itself, on a computer-sized and a phone-sized screen (a few minutes)
git add -A && git commit -m "…" && git push        # Vercel publishes main automatically
```

- Needs python3 with Pillow, and node 18+. The UI tests in `dev/test/ui/` use Python Playwright with Chromium and take a few
  minutes each, because the 3D is slow in software rendering. `world.py` is the one that covers the world; the older ones
  cover the dashboard and members' pages, and some of them predate the vintage frames (they look for frame names that no
  longer exist).
- In the test copy (`/lab/dbg.html`) and on the live site, `window.__world` helps with checks: `state()` (where you are, and
  `show`/`cine`/`fov` for the showcase), `go(stop)`, `set({x,z,yaw,pitch})`, `draw()`, `info()`, `joy`. `?q=low` / `?q=high` fix
  the graphics quality; `?debug` reports shader errors.
- To try King George's questions on your own computer: `node dev/test/mockai.js &` (a pretend AI), then start the local site as
  `ANTHROPIC_API_KEY=test GEORGE_TEST_URL=http://127.0.0.1:8795/v1/messages node dev/test/devserver.js &`. `world.py` then
  checks an AI answer; without them it checks his prepared answers instead. (`GEORGE_TEST_URL` is
  only honoured for an address on the same computer.)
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
- `ANTHROPIC_API_KEY`: King George's AI answers to visitors' questions. **Not set yet.** Until it is, his question box
  gives his prepared answers instead (see "Things to keep true"). Optional: `GEORGE_DAILY_MAX` (most questions answered in a day,
  all visitors together; 400 unless set) and `GEORGE_MODEL` (which Claude model answers; `claude-haiku-5-5` unless set).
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
- Frames: paintings hang in the world as bare canvases, with no frames (Pam's choice, December 2026): a thin canvas with
  dark edges and a soft shadow (`hangAll()` in 50-render.js). Nothing may ever cover part of a painting. The fifteen vintage
  frames (`frameStyle()` in `dev/src/world/10-frames.js`; which painting gets which is `FRDEF`, in the master page and in
  `app.src.js`) are still used by 'View on your wall' (through `window.__frame3`), by the plain pages (`/works`, `/art/…`,
  where each is drawn as a ring) and by the dashboard's frame chooser. The phones' AR models carry the earlier plain gilt frame.
- The world (December 2026, Pam's brief: "like pamsaviary.com", surreal, a trippy twisting hallway, a faintly mirrored floor,
  keep King George and every shop feature):
  - Paintings are shown in their true colours: no room light, glow or tint is ever applied to a painting.
  - The Twisting Hall turns only between paintings, and the Hall of Doors winds only between them: wherever a painting hangs,
    the hall is level and straight along its whole panel and name plaque (`planWorld()` in 30-plan.js), because paintings,
    panels and plaques are rigid and a curved or twisted wall would cut into them. The Hall of Doors never bends tighter
    than 4 m across; a hall crowded with large paintings winds more gently. `node dev/test/path.js` checks all of this.
  - Visitors who ask their device for less motion get a hall that doesn't twist or wind, walks that arrive at once, and no
    drifting or flickering. Keep that true for anything new that moves.
  - Everything can be reached without walking: Walk for me, the Map, previous/next, and King George's tour. Keep it so.
  - The walk is the collections only: the Courtyard, then one room per collection (the first in the Twisting Hall, then the
    Cloud Room, the Hall of Doors, the Starlit Arches, the Stair Room, the Ripple Room, and round again), then the Balcony.
    Paintings in no collection hang in a last room, "New from the studio", so nothing is left out. There is no "This Month's
    Favourites" (Pam removed it, December 2026): each painting hangs once. The catalogue's old `favs` list is still stored and
    saved untouched, but nothing shows it and the dashboard no longer edits it.
  - Walking: W and S (or the up and down arrows) walk forward and back, A and D (or the left and right arrows) turn (Pam's
    choice: no sidestep), Shift to hurry, a click or tap on the floor, and on phones and tablets only an
    on-screen joystick (shown when the main pointer is a finger, `pointer:coarse`; computers never show it: Pam's choice).
    The mouse wheel does not walk (Pam's choice). E opens the painting you are at, Z its close-up, T calls King George.
  - The showcase: walking past a painting turns the camera briskly to it and holds, every time you pass it (Pam's choice:
    it is ready again once you are a few steps away); a fresh press of a walking key (or the joystick, a drag, Escape) lets go and the view turns back the way you were
    heading. It never takes over for visitors who ask for less motion, and it never draws anything over a painting (the bars
    and the slow creep closer are skipped when a painting already fills its wall).
  - The Enquiries card on the Balcony wears the world's dark-glass look (like the Map) and has a close button; once closed, a
    small "Enquiries" button brings it back, and it returns by itself the next time the visitor walks out there.
  - The controls that float over the world wear its dark glass (night purple, white edge, a soft pink-violet glow): the top
    pills, the Map, the room bubble at the foot of the screen, the phone's card naming each room, the Enquiries card, and
    the price bubble under each painting (its "Enquire to buy" is the one bright button). Still in the earlier cream
    "paper" look: King George's bubble and tab, and the pop-up forms (painting details, the Enquire to buy form, Contact,
    Account). Pam is restyling piece by piece; ask before changing those.
  - The little hidden eyes are only a game: no prize, discount or sign-up may ever be attached to them.
  - A new room kind needs: an entry in `KINDS` and `ROOMS` (30-plan.js), a builder in `BUILDERS` (40-build.js), its air in
    `AIR` (60-walk.js) and a panel colour in `SLABS` (50-render.js).
- King George is always on screen once the visit has begun (Pam's choice): the pigeon stands in his corner and never flies
  off, and the old "King George" tab that stood in for him is no longer shown. Click or tap him (or press T) to talk.
- King George's voice is the visitor's own browser reading his words aloud (no recordings); the speaker button in his bubble
  turns it off, and the choice is kept on their device. His welcome to the realm (first visit, after Begin) teaches the
  controls; its words are Pam's to edit in Dashboard → Site text ("King George — the welcome to the realm").
- Calling King George (his button, his tab, or T) offers two things only (Pam's choice, December 2026): a box to type a
  question in, and a tour ("Take me on a tour" / "No, thank you"). No list of ready-made questions. Until the AI is switched
  on, a typed question gets the prepared answer that fits it (`prepared()` in 70-ui.js: buying, prints, commissions, the
  collectors' circle, contact, the way round, the controls, the painting you are at), and anything else is passed to Pam; the
  question never leaves the visitor's browser. Those prepared answers are Pam's to edit in Dashboard → Site text.
- King George's questions (the server's `ask`, only when `ANTHROPIC_API_KEY` is set): the AI is given the published catalogue
  and Pam's confirmed buying details and nothing else (`georgeFacts`, `georgeSystem` in app.src.js). Keep its rules: only state
  what is in those facts, never invent, no discounts, promises, reservations or investment talk, say it is an AI if asked. Its
  suggestions come back as buttons the visitor must press; it never acts by itself. Nothing a visitor asks is stored (only a
  daily count, which caps the cost). The small print under the question box ("written by an AI and can be wrong") stays.
- `vercel.json` allows the microphone for the site itself (`microphone=(self)`) so visitors can speak a question; the browser
  still asks each visitor first. Keep the camera and microphone limited to `self`.
