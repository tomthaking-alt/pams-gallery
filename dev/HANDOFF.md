# Pam's Gallery: where things stand (30 November 2026)

## The surreal world (branch `surreal-world`: a preview, not yet live)

Pam asked for the gallery to look and navigate like pamsaviary.com, in a surreal style taken from her Pinterest board
"Art exhibition": above all a trippy twisting hallway and a glossy, faintly mirrored floor. King George and every shop
feature stay. The branch replaces the Greek hall with a walk-around world:

- **The walk**: the Courtyard (a rainbow door on a mirror lake) → the Twisting Hall (this month's favourites) → one room per
  collection (the Cloud Room, the Hall of Doors, the Starlit Arches, the Stair Room, the Ripple Room, then round again) →
  the Balcony (enquiries, under the moon). Rooms are made from the catalogue, so new works and collections appear by themselves.
- **Getting about**: Begin; drag to look; W A S D or arrow keys; click or tap the floor; press and hold on a phone; the mouse
  wheel; Walk for me; the Map; previous / next; King George's tour.
- **Also new**: eight little hidden eyes to find (just for fun), specks of light in the air, room names hanging in the air.
- **Unchanged**: the price bar, painting windows, zoom, View on your wall, enquiries, offers, auctions, prints, commissions,
  accounts and early access, the dashboard, the plain pages (`/works`, `/art/…`), the fallback for browsers without 3D.
- **Checked**: 37 browser checks (`dev/test/ui/world.py`) and the server tests pass on the local copy.
- **Not done yet / to decide with Pam**: her look at the preview on her own phone and computer; real-device speed on an older
  phone; whether to keep the hidden eyes; wording of King George's new lines (Dashboard → Site text); the phones' AR models
  and the share picture still show the earlier look.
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
4. Read the Privacy page once (it was written as a draft).
5. Optional: add a site credit (Site text → About this site), and real testimonials and press when she has them.

## Ideas not done yet
- A launch kit: social posts, a launch email, and a message to galleries and dealers.
- Adding the site to Google Search Console (Pam signs in herself).
- A wording pass on the welcome text, About page and buttons, and a final look-and-motion pass on the 3D gallery.
- A drafted case study ("Pam's Gallery: case study (draft)") is in her Claude artifacts.
