# Pam's Gallery: where things stand (13 December 2026)

## The surreal world (branch `surreal-world`: a preview, not yet live)

Pam asked for the gallery to look and navigate like pamsaviary.com, in a surreal style taken from her Pinterest board
"Art exhibition": above all a trippy twisting hallway and a glossy, faintly mirrored floor. King George and every shop
feature stay. The branch replaces the Greek hall with a walk-around world:

- **The walk**: the Courtyard (a great door in royal purple and gold, on a mirror lake) → one room per collection (the first in the Twisting Hall,
  then the Cloud Room, the Hall of Doors, the Starlit Arches, the Stair Room, the Ripple Room, then round again; paintings in
  no collection hang in a last room, "New from the studio") → the Balcony (enquiries, under the moon). Rooms are made from the catalogue, so new works and collections appear by themselves.
- **Getting about**: Begin; W A S D or arrow keys (Shift to hurry); an on-screen joystick on phones and tablets only; drag to
  look; click or tap the floor; Walk for me; the Map; previous / next; King George's tour. Everything walks faster than in the
  first preview, and the mouse wheel no longer walks (Pam's request, 1 December).
- **Second round (1 December, Pam's requests)**:
  - *No frames*: paintings hang as bare canvases. The frames remain in 'View on your wall', on the plain pages and in the
    dashboard's chooser; ask Pam whether she wants them gone there too.
  - *The showcase*: walk past a painting and the camera turns to it, glides in and holds, with dark bars top and bottom and
    the painting's sharpest picture; a fresh key press walks on. Once per painting per visit (ask Pam if she wants it every
    time). Never for visitors who ask for less motion.
  - *The welcome to the realm*: on a first visit King George greets the "traveller" to Pameo, "the realm between waking and
    dreaming" (a name Claude made up at Pam's request: it is the first box under Site text → King George — the welcome to the
    realm), and teaches the controls a step at a time, aloud. E inspects a painting, Z opens its close-up, T calls him.
  - *His voice*: the visitor's browser reads his words aloud; a speaker button turns it off. How he sounds depends on the
    visitor's device (a deep British voice is chosen where there is one).
  - *Questions (AI)*: built and tested against a pretend AI, but **switched off until Pam adds `ANTHROPIC_API_KEY` in
    Vercel**. Then a question box (and a microphone button, where the browser can listen) appears in his bubble. He answers
    only from the catalogue and her confirmed buying details, in a sentence or three, and can offer buttons (take me to a
    painting, enquire, map, …). Nothing asked is stored; a daily ceiling (400 questions unless `GEORGE_DAILY_MAX` is set)
    caps the cost. The Privacy page explains it by itself once the key is there. Not yet tried with the real AI service.
- **Also new**: eight little hidden eyes to find (just for fun), specks of light in the air, room names hanging in the air.
- **Unchanged**: the price bar, painting windows, zoom, View on your wall, enquiries, offers, auctions, prints, commissions,
  accounts and early access, the dashboard, the plain pages (`/works`, `/art/…`), the fallback for browsers without 3D.
- **Third round (2 December, Pam's requests)**:
  - *No monthly favourites*: the walk is the collections only, the first of them in the Twisting Hall, each painting hung
    once. The dashboard's tab is now just "Collections"; the old favourites list stays in the saved catalogue, unused.
  - *Joystick on phones and tablets only*: computers no longer show it.
  - *King George's menu*: no list of questions any more. Calling him gives a box to type a question in, and "Take me on a
    tour" / "No, thank you". Until the AI key is added, a typed question gets the prepared answer that fits it (buying,
    prints, commissions, the circle, contact, the way round, the controls, the painting you are at); anything else he
    passes to Pam. With the key, the AI answers instead.
  - *The Enquiries card on the balcony*: restyled in the world's dark, glowing look, with a close button; a small
    "Enquiries" button brings it back.
  - *The room bubble at the foot of the screen* (and the phone's card naming each room), and *the price bubble under each
    painting* (title, price, "Enquire to buy"): the same dark glass. Still cream: King George's bubble and the pop-up forms
    (painting details, the Enquire to buy form, Contact, Account); ask Pam whether she wants those changed too.
- **Fourth round (2 December)**: the price bubble under each painting in the dark look; A and D turn (no sidestep); King
  George always stands in his corner (no "King George" tab in his place); the showcase happens every time you walk past a
  painting, and is quicker (the camera turns in under a second).
- **Fifth round (13 December)**: in the winding Hall of Doors the curved wall cut through the end of some paintings' cream
  panels and name plaques. Now the winding pauses along each painting, so the wall there is straight; the hall still winds
  right, left, right between them (a little more gently in rooms of many large paintings). The Twisting Hall had the same
  weakness for paintings wider than about half a metre (not visible yet, as no sizes are set): its level stretches now
  grow with the painting. A new quick check, `dev/test/path.js`, covers both halls.
- **Sixth round (13 December, Tom's request)**: *the entrance in royal purple and gold*: the great door's rings (and the
  same door seen from the Balcony), the terrace's edge lights and the columns' rings; no rainbow. *King George removed
  completely*: the pigeon, his welcome, voice, tour and question box, the server's AI answers, his boxes under Site text, his
  bird in the opening film, and his part of the Privacy page; the site no longer asks for the microphone. Instead, a
  first-time visitor gets a short guide after Begin (how to walk, how to open a painting), in the world's dark glass. Pam's
  original brief asked to keep him, so check she is happy; he can be brought back from the git history (commit `231ae88`).
- **Checked**: the browser checks (`dev/test/ui/world.py`), the halls' shape (`dev/test/path.js`) and the server
  tests pass on the local copy.
- **Not done yet / to decide with Pam**: her look at the preview on her own phone and computer (walking speed, the feel of
  the joystick, the showcase and the short guide, can only be judged on a real device); real-device speed on an
  older phone; whether to keep the hidden eyes; whether she is happy without King George; the phones' AR models and the share picture still show the earlier look.
- **To put it live**: merge `surreal-world` into `main` (Vercel publishes `main`). To go back: revert that merge.

## What the site does today (live at itsamepameo.com: the earlier gallery, until the world above is approved)

**For visitors**
- A walk-through 3D gallery: sunlit Greek halls, an opening film, King George the guide bird and a balcony.
  Each collection has its own wall, and every painting hangs in a frame chosen to suit it (15 frame styles).
- Painting windows with zoom, sharing, and "View on your wall":
  - choose your live camera or a photo of any wall
  - the painting appears as a 3D framed object, with 13 frames to try and a turn control
  - on iPhone and Android, the first six paintings also offer a true-size AR viewer
- A Collections page with a "Just arrived" section, plus Prints, Commissions, Galleries & press (with a press kit),
  Buying with confidence and Privacy pages.
- A page of its own for every painting (`/art/<name>`), an All works page (`/works`), a sitemap, link previews and a proper 404 page.
  These work without JavaScript.
- Enquiries, offers, auctions and bids, messages and commission requests, all with spam protection. After each one,
  people see clear "what happens next" steps.
- The collectors' circle (free membership): early access to new paintings for a window Pam sets (currently
  48 hours), and a signed print for completing a collection. Visitors see a blurred preview and a countdown.
- An email sign-up with proper consent (it asks people to confirm by email once email is switched on), and an unsubscribe link in every email.
- Watermarks on anything downloadable; right-click and long-press saving blocked; copyright details inside every picture file.
- Home-screen icon, an offline page, smaller WebP pictures, a faster opening with a percentage, a simple view for
  slow or older devices, music only when chosen, and keyboard and screen-reader support.

**For Pam (Dashboard)**
- Orders and enquiries, messages, members, the mailing list, paintings (prices, sizes, frames, members-only dates),
  collections, site text, settings (including Buying & delivery and the early-access window) and a Grow plan.
- **Visitors**: live "active now", unique visitors, page views, average visit, bounce rate, a trend chart, sources
  with conversion rates, countries, devices and browsers, and most-viewed paintings, for any date range in any timezone.
  Bots and Pam's own visits are left out. Counting started on 9 November 2026.

**Quality checks** (last run 9 November 2026): about 120 automatic checks pass. Mobile PageSpeed for /works scored
95 for performance, 100 for accessibility, 100 for best practices and 100 for SEO.

## Pam's to-do list
1. Add a size and year to every painting (Dashboard → Paintings). None have sizes yet.
2. Check the buying details Claude filled in as placeholders (Settings → Buying & delivery). Most important:
   the certificate of authenticity. There is a printable certificate template in her Claude artifacts.
3. Switch on email in Vercel (`RESEND_API_KEY` + `MAIL_FROM`), and Stripe (`STRIPE_SECRET_KEY`) for card payments.
   (`ANTHROPIC_API_KEY` is no longer needed: it was for King George's questions, and he has been removed.)
4. Read the Privacy page once (it was written as a draft).
5. Optional: add a site credit (Site text → About this site), and real testimonials and press when she has them.

## Ideas not done yet
- A launch kit: social posts, a launch email, and a message to galleries and dealers.
- Adding the site to Google Search Console (Pam signs in herself).
- A wording pass on the welcome text, About page and buttons, and a final look-and-motion pass on the 3D gallery.
- A drafted case study ("Pam's Gallery: case study (draft)") is in her Claude artifacts.
