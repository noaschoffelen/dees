# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Static marketing website for **Dees** — a bakery/ateliers/coffee spot in Tilburg (brood •
ateliers • koffie). Plain HTML/CSS/JS, no build tooling, no framework, no package.json.
Content and copy are in Dutch.

## Running locally

No build step. Serve the site with any static file server, e.g.:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. (`npx serve .` also works.)

There is no test suite, linter, or build/deploy command in this repo.

### Lokaal bekijken

Na elke voltooide wijziging: zorg dat de lokale development server draait
(start deze als hij nog niet actief is) en geef de gebruiker de lokale URL
(bijv. http://localhost:8000) om de wijziging direct te bekijken.

`python3 -m http.server` stuurt geen cache-control headers mee, waardoor
browsers CSS/JS agressief cachen en de gebruiker soms een verouderde versie
ziet. Voeg daarom altijd een cache-bustende query-parameter toe aan de URL
die je deelt, bijv. `http://localhost:8000/?v=<timestamp>` (of op de
specifieke pagina, bijv. `index.html?v=<timestamp>`), zodat de gebruiker
zonder hard-refresh altijd de laatste versie ziet.

Een query-parameter op de pagina-URL helpt alleen voor de HTML, niet voor de CSS/JS
die de pagina laadt. Start de lokale server daarom liever zó, dan stuurt hij
`Cache-Control: no-store` mee en laadt de browser CSS/JS altijd vers:

```bash
python3 -c 'import http.server as h
class H(h.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header("Cache-Control","no-store"); super().end_headers()
h.ThreadingHTTPServer(("",8000),H).serve_forever()'
```

## Hosting

Deployed on **Vercel**, connected to this GitHub repo (`noaschoffelen/dees`), root as
source directory, no build command. Custom domain `deestilburg.nl` points at Vercel via
DNS (A records to Vercel's edge IPs, managed through Cloudflare DNS). There used to be a
duplicate `site/` copy of the whole tree (a leftover from early GitHub Pages hosting) —
it was removed once Vercel/root became the single source of truth, and GitHub Pages
itself was disabled on the repo. There should only ever be one copy of the site files
and one active host now; if a `site/` directory or GitHub Pages reappears, flag it
rather than silently maintaining two copies.

`vercel.json` sets `"cleanUrls": true`, so every page is linked/referenced without its
`.html` extension (`menu.html` → `/menu`) — internal links, `sitemap.xml`, and `og:url`
tags all use the extensionless form; Vercel handles the redirect from the old `.html`
URL automatically. This only works on Vercel — the plain local dev server (`python3 -m
http.server`) does **not** understand `cleanUrls`, so internal nav links will 404
locally even though they resolve fine once deployed (use `vercel dev` instead if you
need cleanUrls or the `/api/*` functions to work locally — see "Email & forms backend"
below). `robots.txt` and `sitemap.xml` live at the repo root alongside the pages.

DNS is on **Cloudflare** (nameservers `raina`/`ray.ns.cloudflare.com`), self-managed by
the client (own account, scoped "Edit zone DNS" API token — never the Global API Key).
The root and `www` records point directly at Vercel and are **not** proxied (grey cloud,
"DNS only") — Vercel's SSL and the mail records below both expect that; don't turn
proxying on without re-checking both still work. Google Workspace handles the actual
`@deestilburg.nl` mailboxes (MX `smtp.google.com`, DKIM `google._domainkey`, SPF
`v=spf1 include:_spf.google.com ~all`, DMARC `p=none`) — Resend's own MX/SPF/DKIM live
scoped to the `send.` subdomain specifically so they never collide with Google's root
records (see below).

## Structure

```
index.html          Home — "Ken je Dees?"
menu.html            Menu — full menu, pulled from the client's own physical menu card
ateliers.html        Ateliers — "de makers van Dees": the 7 makers in the ateliers, with its own
                     css/ateliers.css + js/ateliers.js (see "Ateliers-pagina" below)
werkplekken.html     Werkplekken — bureau (desk) rental: monthly prices (€200/225/250 ex btw), day
                     rental shown FIRST (€40 all-in incl. 2× koffie, fris, lunch, water / €20 desk
                     only, both incl. btw; no own food or drink — day rental only), then monthly
                     + perks, + contact form
team.html            Team (was `crew.html` / "Dees Crew"; `/crew` 301-redirects to `/team` via
                     `redirects` in vercel.json) + sollicitatie (application) form
vergaderen.html      Vergaderen — meeting room info + booking-request contact form
privacy.html          Privacybeleid — linked from every footer and both forms
contact.html          Contact — address, phone, email, socials, embedded Google Map
robots.txt            Allow-all + sitemap pointer
sitemap.xml            The 8 pages, extensionless URLs
vercel.json            cleanUrls + trailingSlash + security headers (CSP etc.) config
api/
  ateliers-contact.js   Serverless function behind the ateliers/bureau contact form (see below)
  crew-apply.js         Serverless function behind the sollicitatie form (see below)
  kerstbrood.js         Christmas bread orders → Google Sheet + mails (see "Kerstbrood bestellen")
  vergaderen-contact.js Serverless function behind the vergaderen booking-request form (see
                        below) — temporary stand-in until the client's own booking/
                        reservation system is wired in; vergaderen.html has a
                        `#reservering-module` wrapper around this section specifically so
                        that swap is contained to one block
  _utils.js             Shared helpers (header sanitizing, email validation, rate limit) —
                       the `_` prefix keeps it from becoming its own route
css/
  styles.css         Design system: color/type/spacing tokens in :root, then components
  fonts.css           Local @font-face rules (Serial B Neue: regular + heavy)
js/main.js            Vanilla JS, no dependencies (see below)
js/logo-kleur.js       Tiny <head> script: gives the nav logo (and the homepage hero) a
                       different brand color on every page load (see below)
assets/
  fonts/              Locally hosted Serial B Neue webfonts (.woff2/.woff) — just the
                       Regular/Heavy files actually used; the full 10-weight source
                       family lives in brand/fonts/, not here
  img/                logo/ (SVG), hands/, photo/, graphic/ (incl. the og:image social
                       card) — only assets actually referenced by a page belong here;
                       unused exports/photo options go in brand/ instead
```

`brand/` (root only) holds source material: the brandbook PDF, official logo exports
(`brand/logo/<color>/{SVG,EPS,AI,1x}`), font drops (`brand/fonts/`), the original hand
icon upload (`brand/hands/`), and moodboard/hero/reserve photos (`brand/images/`,
`brand/moodboard/`). It is not served — treat it as where raw deliverables from the
designer (DETLET) or the client land, including photo options that didn't end up on the
site, before being processed into `assets/`.

Every HTML page follows the same shape: `<header class="nav">` with the same nav links,
a `#mobile-menu` panel, page content, and a shared footer — copy-paste consistent across
pages rather than templated (there's no templating system). When changing shared chrome
(nav, footer, mobile menu), update it identically across all eight pages (`index`, `menu`, `ateliers`,
`werkplekken`, `team`, `vergaderen`, `contact`, `privacy`).

The nav is: Home · Menu · **Bij ons** ▾ (Vergaderen, Ateliers, Werkplekken, Team) · Contact.
On desktop "Bij ons" is a `.nav__group` with a `<button class="nav__group-toggle">` and a
`.nav__dropdown`; the current page's link gets `aria-current="page"` and, when it's one of the
four sub-pages, the group gets `is-current`. The mobile menu lists the same items flat, with
a `menu__group-label` "Bij ons" and the four sub-pages as `li.menu__sub`.

## Design system (`css/styles.css`)

CSS custom properties in `:root` are the single source of truth for brand values:

- Colors: `--blue #94C5ED`, `--red #F11F0A`, `--purple #5F1B47`, `--ink`, `--paper`
  (plus derived `--blue-deep`, `--paper-warm`, `--ink-soft`)
- Type: `--font-display` and `--font-body` both resolve to **Serial B Neue** (loaded at
  weight 400 "regular" and weight 800 "heavy" in `css/fonts.css`) — headings/kickers/
  buttons use `font-weight: 800` (heavy), body text defaults to 400 (regular). Fluid
  `clamp()`-based `--fs-*` sizes.
- Layout rhythm: `--maxw`, `--gutter`, `--section-y`, `--radius` / `--radius-lg`

Change brand colors/type/spacing here rather than hardcoding values in individual pages.

The **marquee** (`.marquee`/`.marquee__track`, used on every page) is a seamless
infinite-scroll built from two identical `<span>` copies of the same phrase; the track
uses `width: max-content` and `flex-shrink: 0` on the spans specifically to avoid the
content getting visually squeezed/overlapping at narrow viewports — don't remove those
without re-testing the loop at multiple widths. The whole track (not the individual
spans) carries the `skewX(-7deg)` transform, combined with the scroll `translateX` in
the same `@keyframes` rule, so the seam between the two repeated copies stays visually
consistent.

The pointing-hand icon (`assets/img/hands/h-right.svg`, used via `.hand-inline` and
inside marquees) has a small `wiggle` keyframe animation (a forward/back "poke", not a
rotation) applied via `.hand-inline`; marquee hand icons intentionally do **not**
animate. Respect `prefers-reduced-motion` when touching any animated element (see the
`@media (prefers-reduced-motion: reduce)` block).

## `js/main.js` behavior

Single IIFE, no dependencies, covers these independent concerns — keep additions scoped
the same way rather than introducing a framework or build step:

1. Footer year (`#jaar`)
2. Mobile nav toggle (`.nav__toggle` / `#mobile-menu`, syncs `aria-expanded`), plus the
   desktop "Bij ons" dropdown (hover opens; click/Enter toggles; Escape / click outside closes)
3. Scroll-reveal via `IntersectionObserver` for any `.reveal` element (falls back to
   immediately showing content if unsupported)
4. Contact forms (`form[action^="/api/"]`) — used by `werkplekken.html`, `team.html` and
   `vergaderen.html`.
   Intercepts submit, converts any `<input type="file">` fields to `{filename, content}`
   (base64) via `FileReader`, then POSTs everything as one JSON body to the form's own
   `/api/*` endpoint. Client-side blocks file uploads over ~3MB combined (see "Email &
   forms backend" for why) and shows inline status in `.form__status`, disabling the
   submit button while in flight.
5. Homepage hero pop-ups: the words Brood / Ateliers / Koffie in the hero `<h1>` are
   `<button class="hero__woord" aria-controls="pop-…">`; each opens its own `.hero__pop`
   card (photo + short text + link). The cards live *outside* the `<h1>` on purpose, so
   the heading Google sees stays just "Brood Ateliers Koffie". They are `position: fixed`
   (the hero has `overflow: hidden`) and placed by JS above the word, or below it when
   there's no room. Mouse: open on hover, stay open while over word or card. Touch:
   tap to toggle, tap elsewhere / scroll / Escape closes. Photos: `brood-desem.jpg` and
   `koffie-espresso.jpg` and `Ateliers/atelier-werkplek.jpg` (a 4:3 crop) — all web-sized
   from the client's originals in `brand/images/`. The short texts are a first draft based on existing site copy.

`js/logo-kleur.js` is deliberately separate from `main.js` and loaded synchronously in
`<head>` on all eight pages: it picks a random brand color (red/purple/blue/ink, never
the same as the previous page via `sessionStorage`) and sets `--logo-kleur` on `<html>`
before first paint, so the logo doesn't visibly flash from one color to another. The
nav logo is a `<span class="nav__logo-mark">` that uses the wordmark SVG as a CSS
`mask` with `background-color: var(--logo-kleur)` — not an `<img>` — which is what makes
the color swappable.

The same script also picks a homepage hero theme (`data-hero="rood|paars|blauw"` on
`<html>`, again never the same twice in a row). `.hero` defines `--hero-bg`, `--hero-fg`
(logo + heading), `--hero-hand` and `--hero-addr`, and the `:root[data-hero=…] .hero`
rules override them — add a theme there plus its name in `logo-kleur.js`. The hero hands
are mask-based spans (`.hero__hand-icon`), not `<img>`s, so they can follow the theme.

## Ateliers-pagina (`ateliers.html`, `css/ateliers.css`, `js/ateliers.js`)

The showcase page for the 7 makers (Arts of Abby, Daycare, Het Kleinste Wijndoosje,
Jamland, Kaapstad, Kristie van der Wekke, Studio Bouks.). Its CSS/JS are separate files
loaded only by this page, so it can change without touching the rest of the site.

- Hero: a small heading ("De makers van Dees" — the client found a big title too
  bombastic) above a row of `a.maker-kaart` cards — on desktop all seven in ONE row (grid
  of 7) so they're visible at a glance without scrolling, a client requirement; (framed photo + name
  sticker, slight tilt via `--r`). No absolute positioning: an earlier floating collage
  overlapped at some viewport sizes. Clicking a card jumps to that maker.
- `.makers` rail: on desktop (≥900px, no reduced motion) `js/ateliers.js` adds `is-rail`,
  makes `.makers__sticky` sticky, sizes the section so vertical scroll distance equals the
  track's horizontal overflow, and translates `.makers__track` sideways. Every panel gets a
  `--d` (-1..1, distance from centre) that `ateliers.css` uses for the photo/name parallax.
  On mobile / reduced motion the panels just stack and slide in via IntersectionObserver.
  The rail also switches itself off (→ stacked layout) when any maker's text column
  doesn't fit inside one viewport height — e.g. on 1280×800 laptops or a low browser
  window. Don't "fix" that with a scrolling text column inside the panel: the client
  tried it and it scroll-fights with the page.
  Maker names (`.maker__naam`) size with their own text column via container units
  (`cqi`, `.maker__tekst` is a size container) and never break mid-word; panels with
  the photo on the right swap the grid columns so the text always gets the wide one.
- Each maker is an `<article class="maker maker--{kleur}">` (kleur: rood/blauw/paars/
  papier/inkt) with a photo (`.maker__deur` — same rounded frame as the homepage `.photo-row`),
  optional `.maker__extra` round
  photo and `.maker__logo` sticker (`--masker` variant recolours single-colour logos).
- Order is shuffled on every page load by `js/ateliers.js` (rail panels, rail nav, hero
  collage positions, marquee) so no maker gets "voorrang" — that's a client wish, don't
  replace it with a fixed order. Panel colours are reassigned in sequence after the
  shuffle (blauw/inkt/papier/rood/paars), so the `maker--{kleur}` in the HTML is only
  the no-JS fallback.
- All seven texts come from the makers themselves (Studio Bouks.' is a Dutch translation of
  their English blurb); each maker has an Instagram link.
  Source material from the makers lives in `brand/makers/<naam>/` (not served).

## Beweging (gedeeld, in `css/styles.css` + `js/main.js`)

Client wish: the site should feel dynamic but **subtle** — small fades and short slides,
no bouncing, spinning or large movements ("niet misselijk"). The shared pieces:
`.beeld-hero` (big photo next to the title, gently floating `.zweef-sticker`s, light scroll
parallax via `--s`), `.pop-in` (children fade up one by one inside a `.reveal`),
`.foto-duo`, `.zijwaarts`, and `.zwevende-knop` (fixed CTA such as "Afspraak plannen",
shown after the first section and hidden while its `href` target is in view). `.beeld-hero`
is used on `vergaderen.html`, `werkplekken.html` and `contact.html` (variants `--blauw`,
`--rood`); long forms sit in a `.form-rij` grid next to a sticky `.kolom-plakt` column. `menu.html` has a sticky `.menu-chips` category
bar (sits under the nav via `--nav-h`, set in `main.js`). The ateliers page has its own,
bolder motion in `css/ateliers.css` — the client explicitly liked that one.

## Email & forms backend (`/api/*`)

Both forms post JSON to their own Vercel serverless function (plain Node.js,
`module.exports = async function handler(req, res) {...}`, no framework) which sends the
actual email via the **Resend** API (`api.resend.com/emails`, `RESEND_API_KEY` env var —
set in Vercel's Production **and** Preview environment variables, not just `.env.local`;
a local-only key does nothing once deployed). Resend's domain verification lives on the
`send.` subdomain (see DNS note above), and the sending "From" address stays Dees's own
verified address — only the **display name** is set to the submitter's name, since the
literal From address can't be spoofed to the visitor's own email (SPF/DKIM/DMARC block
that, by design). `reply_to` is set to the visitor's address so replying in Gmail goes
straight to them.

- `api/ateliers-contact.js` → `ateliers@deestilburg.nl`, subject `Interesse atelier — {naam}`.
  Used by the bureau (desk) rental enquiry form on `werkplekken.html` (it lived on
  `ateliers.html` until the two pages were split; the endpoint name stayed).
- `api/crew-apply.js` → `info@deestilburg.nl`, subject `Sollicitatie website — {naam}`.
  Accepts `cv`/`motivatie` as `{filename, content}` and attaches them directly to the
  email via Resend's `attachments` field (base64) — no third-party file host needed.
  Server-side re-validates file extension (`.pdf`/`.doc`/`.docx`) and combined size
  (~4MB base64 ≈ Vercel's hard 4.5MB request-body limit) since the client-side check is
  trivially bypassable by posting to the endpoint directly.
- `api/vergaderen-contact.js` → `info@deestilburg.nl`, subject `Vergaderruimte aanvraag —
  {naam}`. Also collects `datum` (gewenste datum), `boeking` (per uur / ochtend / middag / hele
  dag), `personen` and `arrangement` (drankarrangement) on top of the usual
  naam/email/telefoon/bericht fields. This is a temporary stand-in for the
  client's own booking/reservation system (not wired in yet) — once that's available,
  update the `#reservering-module` block in `vergaderen.html` rather than building a
  parallel section.

All three endpoints share `api/_utils.js`: `sanitizeHeaderValue` (strips `\r\n`/`"<>"` from
the name before it's interpolated into the From/Subject headers — prevents header
injection), `isValidEmail` (basic format check), and `isRateLimited` (in-memory,
per-IP, 5 requests / 10 min). That rate limiter is **best-effort only** — its `Map`
lives in module scope, so it only persists for as long as a given serverless instance
stays warm, and resets on a cold start. It's a deliberate, zero-cost/zero-dependency
mitigation against basic scripted spam, not a hard guarantee; don't rely on it for
anything security-critical. Both forms also carry a honeypot field (`name="website"`,
visually hidden, `tabindex="-1"`) — a filled-in honeypot makes the handler return `200
{ok:true}` without actually sending anything.

**Testing locally:** `python3 -m http.server` can't run these functions or `cleanUrls`
— use `vercel dev` instead, and pass the key inline
(`RESEND_API_KEY="re_..." vercel dev`) since `vercel dev` has not reliably picked up
`.env.local` in this project (root cause not fully confirmed — possibly the space in
the `/Users/noa/ Dees/Website` folder name).

## Kerstbrood bestellen (tijdelijk, december 2026)

User-facing wording is "brood voor kerst" — never "kerstbrood" (that suggests a kerststol).
The `kerstbrood` name only survives in file names, the API route and the shareable
`/kerstbrood` + `#kerstbrood` URLs (a QR code already points there — don't rename them).

`js/kerstbrood.js` (loaded after `main.js` on every page except privacy) builds a permanent
(non-dismissable) order button bottom-left + a `<dialog>` order pop-up (auto-opens once per
visit, 1.5 s after landing — sessionStorage) and injects its own `css/kerstbrood.css`.
Any link to `#kerstbrood` opens it (shareable; `deestilburg.nl/kerstbrood` is the Instagram link — a redirect to `/#kerstbrood` in `vercel.json`; the
homepage Brood pop-up links to it). Breads: Blond (800 g), Pitten & Zaden (800 g),
Volkoren (800 g), each with an amount (0–20). Pickup (10:00–16:00) + payment on **donderdag 24 december**.
It posts to `api/kerstbrood.js`, which (1) appends a row to the client's Google Sheet via
an Apps Script web app (`docs/kerstbrood-apps-script.gs` — maps sheet columns by their
header names; `docs/` is kept off the live site via `.vercelignore`), (2) mails
info@ (with a warning if the sheet write failed), (3) sends the customer a confirmation.
Env vars: `KERSTBROOD_SHEET_URL`, `KERSTBROOD_SHEET_GEHEIM` (+ `RESEND_API_KEY`).
`BESTELLEN_TOT` (in both the JS and the API) closes ordering; after that nothing shows.
The same script also lets gentle snow fall in the top (coloured) section of every page
(`.kerst-sneeuw` random flakes, behind the content) until `SNEEUW_TOT` (26 December).
The client tried snow banks, snow caps on the logo/title/stamp and rejected them all —
only the falling background snow stays.
Remove the script tags + files after Christmas.

Holiday closure 25 Dec–3 Jan: `.sluiting` notices next to the opening hours (every footer,
contact hero + tile, homepage "Ken je Dees", and a big `.sluit-balk` bar above the homepage hero) carry `data-tot`; `main.js` removes any
`[data-tot]` element once that date has passed, so they vanish on their own.

## Adres

Dees is two buildings joined into one: the bakery, horeca and meeting room are at
**Korte Tuinstraat 22** (the main/visitor address — footer, contact page, JSON-LD and the
Google Business Profile should all say 22), the ateliers have their own front door at
**Korte Tuinstraat 20** (mentioned as "ingang ateliers" on the contact and ateliers
pages). The homepage hero corner deliberately says "Korte Tuinstraat 20 & 22" (the whole
building). The legal entity (controller in `privacy.html`) is **Dees Tilburg**, Korte
Tuinstraat 22, 5038 SJ Tilburg, KvK-nummer 42058851.

## SEO / social metadata

Every page carries its own `<title>`, `meta description`, and matching
`og:*`/`twitter:*` tags (title, description, `og:url`, and a shared
`assets/img/graphic/og-image.png` social-share card). The homepage additionally has
JSON-LD (`Bakery`/`CafeOrCoffeeShop`) structured data with name, address, `telephone`,
`openingHoursSpecification` (Mon–Fri 08:30–16:30, Sat–Sun 09:00–16:00) and
`sameAs` links (Instagram, Google Business Profile, LinkedIn). The JSON-LD blocks on
`index.html` and `menu.html` are whitelisted by **sha256 hash** in the CSP `script-src` in
`vercel.json` — any edit to their contents (even one character) needs that hash
recomputed and replaced, or the block no longer matches the policy. Search Console is verified
via the `google-site-verification` meta tag on `index.html` only — don't remove it.

## Known placeholders / intentional TODOs

- **Serial A** (the brandbook's slanted/condensed display font, used in the original
  poster-style marquee treatment) is not in use — only unlicensed trial files exist in
  `brand/fonts/A/`. Don't wire it into `css/fonts.css`/`--font-display` until a real
  license is confirmed with the user.
- `privacy.html` is a good-faith first draft based on what the site actually does
  (which forms collect what, which processors — Resend/Google Workspace/Vercel — are
  involved) but has not been legally reviewed; don't treat its wording as final.
- The site currently runs on Vercel's free **Hobby** plan, whose ToS restricts it to
  non-commercial use — technically out of compliance for a revenue-generating business
  site. Flagged to the client; upgrading to Pro is their call, not something to do
  unprompted.
- The sollicitatie form on `team.html` is temporarily closed (team is fully staffed): the
  form stays visible but faded and `inert` behind an overlay pointing to Instagram, and
  `api/crew-apply.js` has `SOLLICITATIES_OPEN = false` as a server-side backstop. Flip
  that constant back to `true` (and remove the `inert`/overlay markup) once hiring
  reopens — don't do it unprompted.
- `contact.html` embeds a Google Maps iframe (no API key, the `output=embed` URL format),
  which needed `frame-src https://www.google.com` added to the CSP in `vercel.json` —
  the only relaxation of an otherwise locked-down policy.
- `vergaderen.html`'s booking section (`#reservering-module`) currently shows a plain
  contact form (`api/vergaderen-contact.js`) instead of a real booking widget — the
  client doesn't have that embed/link yet. Swap it in once available. Room prices,
  arrangements and photos come from the client's flyer (`brand/vergaderen/Workspees.pdf`;
  "Workspees" is the flyer's working title, not the room's name — don't use it as a name).

## Git workflow

- Commit automatisch na elke voltooide en werkende wijziging, zonder te vragen.
  Gebruik een duidelijk, kort commit-bericht dat samenvat wat er is veranderd
  (bijv. "Add contact form to homepage", niet "update").
- Push NIET automatisch naar GitHub. Wacht altijd op expliciete toestemming
  van de gebruiker voordat je `git push` uitvoert.
- Als er iets kapot is of een fout oplevert, commit dan niet — meld dit eerst
  aan de gebruiker.
