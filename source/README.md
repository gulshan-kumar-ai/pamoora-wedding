# A Double Royal Union: wedding invitation

A vertical parallax wedding invitation built with React, Tailwind CSS and Framer Motion.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Publish

The live site (https://gulshan-kumar-ai.github.io/pamoora-wedding/) is GitHub Pages serving the single-file card
in the repository root. After any change:

```bash
npm run release   # builds the card and copies it to ../index.html and "../Wedding Invitation.html"
git add -A && git commit -m "…" && git push
```

Committing only `source/` does not change the live site; the rebuilt `index.html` is what gets
deployed. Pages usually updates within a minute of the push.

## Personalise

| What | Where |
| --- | --- |
| Names, parents, invitation wording, stories, galleries, events, venues, RSVP settings | `src/config/wedding.js` |
| The same wording in Urdu and Sindhi | `src/config/wedding.i18n.js` |
| Buttons, labels and messages in all three languages | `src/strings.js` |
| Swap placeholder art for illustrations | `src/config/artwork.js` (+ files in `public/art/`) |
| Colours & fonts | `tailwind.config.js`, Google Fonts link in `index.html` |

The two wedding lines under the names ("Grouve & Payal — 19 January 2027 · Mithi") are made from
`couples` and each couple's Vivah (the event with `phere: true`) and its venue, so they follow any
change of date or place; `startLine` ("Celebrations begin 16 January · Kunri, Sindh") is the line
above them. The page description and link preview text are built from the same values.

## Languages

English, Urdu (اردو) and Sindhi (سنڌي). Guests choose on the opening doors or with the globe
button in the top bar; the choice is remembered, and a phone set to Urdu or Sindhi starts in that
language. Urdu and Sindhi lay
the page out right-to-left and use Noto Naskh Arabic. Personal names stay in English letters in every
language so nobody's name is misspelt. When you change wording in `wedding.js`, change it in
`wedding.i18n.js` too (anything missing there simply shows in English). Have a native reader check
the Urdu and Sindhi before sending.

## Ceremony timings

The timings are shown as final (`timingsConfirmed: true` in `wedding.js`). If they ever become
uncertain again, set it to `false`: the times and the phere muhurat are then marked "provisional", a
note above the ceremonies says they will be updated, and calendar entries are saved as tentative.

## How the hero works

`HeroScene` is a 260vh section with a sticky, full-screen stage: a royal palace entrance at
golden hour. Scroll progress (`useScroll`) drives every layer through `useTransform`. Each layer
zooms toward the palace doorway at its own rate, which gives the depth:

| Layer | Component | Motion |
| --- | --- | --- |
| Sky, sun, cloud streaks, birds | `art/SkyArt` | drifts down, 1.12× |
| Dunes, palms, far-off kiosks | `art/DistantArt` | 1.5× |
| Palace: towers, chhatris, jharokhas, lit doorway, lanterns | `art/TempleArt` | 3.2× |
| Evening light passing over the stone (computers only) | in `HeroScene` (`.hero-sheen`) | fades as you scroll |
| Mist veil, golden light at the palace's foot | `layers/HazeLayer` | clears as you scroll |
| Polished floor, burgundy carpet, petals, diyas | `art/CourtyardArt` | 3.6× |
| Floral urns, toran | `art/FloralUrn`, `art/Toran` | slide out of frame |
| Doorway light | in `HeroScene` | fades to ivory → next scene |

Full-scene layers share a 1440 × 900 artboard (`ArtBoard`, `xMidYMax slice`), so
replacement art lines up if it is exported at that size, bottom-centre aligned.
The zoom heads for artboard point (720, 700), the foot of the palace steps.

Under a mouse, the layers also drift a few pixels against the pointer, the near ones more than
the far (`data-depth` on each layer's wrapper in `HeroScene`); phones and reduced motion keep
them still. The title (`HeroTitle`) uses the hero's royal palette, `royal-*` in
`tailwind.config.js`: burgundy names, antique-gold titles and rules, and the dates and places
in a small ivory-and-gold panel (`.royal-panel` in `src/index.css`).

Smooth scrolling uses Lenis (`hooks/useSmoothScroll.js`). Reduced-motion users get native
scrolling and no ambient loops.

## Top bar & music

Language (globe), Share and Music sit together in the top corner (`components/ui/TopBar.jsx`). The bar
slides away while the guest scrolls down to read and returns as soon as they scroll up, so it never
sits on top of the content. On phones Share opens the phone's share sheet; on computers it opens a
menu (WhatsApp, Facebook, Instagram, Copy link). The music button pulses three times to invite a tap,
then stays still.

Music never auto-plays: it starts from the "Open the Invitation" tap or the music button.

**The track** is "Raga Kaushi Kanra", Ranjit Makkuni (sitar) & Akram Khan (tabla), from
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:RanjitMakkuniRagaKaushiKanra.ogg) under
CC BY-SA 3.0, edited for the invitation (mono, softer level, fades for a seamless 3-minute loop,
1.5 MB). The licence asks for a credit, which the footer shows (`music.credit` in `wedding.js`).
Film songs (Bollywood) are copyrighted and can't be used on a public site. To change the music,
replace `public/audio/ambient.mp3` (and `audio/ambient.mp3` in the repository root; `npm run release`
copies it) with a track you have the right to use, mastered soft, and update `music.credit`.

**How it plays on phones** (`hooks/useAmbientAudio.js`): the sound starts synchronously inside the tap
(iPhones refuse sound that starts later), through an `<audio>` element, which iPhones play even with
the silent switch on. iPhones ignore volume changes from web pages, so the file itself is mastered
soft; elsewhere it fades in to `music.volume`. It pauses while the guest is in another app (say,
sending the RSVP on WhatsApp) and carries on when they return, and shows the track on the lock screen /
Android notification. If the file is missing or can't play, a gentle synthesized tanpura drone takes
over through an AudioContext unlocked in the same tap.

## Page journey

1. **Temple courtyard** (`components/hero`): walk-in through the temple doorway.
2. **Garden courtyard** (`components/garden`): mehrab arcade, peacocks on the balustrade, with the
   formal invitation card (`components/invitation`) scrolling over it.
3. **Floral mandap passage** (`components/mandap`): a flower wall with a scalloped arch you zoom through;
   the twins' story rises in beneath the heading as the wall clears. On phones nothing is pinned: the
   wall opens as the chapter scrolls in, and the chapter is only as tall as its words.
4. **Meet the Couples** (`components/couples`): couple toggle, arch portraits, story, swipeable gallery.
5. **Om Chowk, Chelhar** (`components/village`): our native village. As the page scrolls, the camera
   flies round a 3D model of the chowk (`src/village3d`): from above the canopy, down through the
   arches to the Oms, out to the front, once round it and back. Phones and small windows fly the same
   way in a shorter run, framed for a tall screen, and end with the caption under the chowk. Where 3D
   can't run, and with reduced motion, the pictures stand in (on phones the front picture, once,
   centred and whole, with the caption under it).
6. **The Two Baraats** (`components/baraat_routes`): a miniature landscape in CSS 3D (no WebGL): a
   sandstone board with terraced hills, villages, gardens and the two brides' wedding pavilions, seen
   from a high three-quarter angle. As the section scrolls in (nothing is pinned; scrolling back plays
   it backwards) the land rises, the camera moves in on Kunri's gold marker, the golden route to each
   bride's town draws, the two processions set out and the names and dates appear, then the camera
   settles on the overview. The couples, days and towns come from `couples` and the Vivah events, as on
   the hero. Hover, tap or focus a place to light it and its route; on desktop the pointer tilts the
   camera. Phones get their own deeper board with fewer pieces; with reduced motion the overview is
   shown at once. The landscape is a symbolic illustration (it says so under the board): the towns'
   places and the routes are composed for the story, not taken from a map (`diorama/layout.js`).
7. **Wedding Festivities** (`components/events`): one scalloped card per ceremony (numbered in the order
   of `events`), in one swipeable carousel per wedding (arrows and dots; each wedding in
   `rsvp.weddings` takes the ceremonies up to its `to` day), then one calendar button, "Add all N events to my calendar" (`CalendarMenu`, N counted
   from `events`): a single `pamoora-wedding.ics` with every ceremony (Apple Calendar, Outlook, Samsung
   and most phones), plus a Google Calendar link per ceremony (Google Calendar adds one event per link).
8. **Venues & Directions** (`components/venues`): tabbed locations with Google Maps embed and directions.
9. **Things to Know** (`components/guide`): who to contact.
10. **Confirm Your Presence** (`components/rsvp`): RSVP on a royal scroll, sent on WhatsApp (or to a
   Google Sheet), with a festive confirmation.
11. **Grand finale** (`components/finale`): lit pavilion over a lotus pond at dusk, floating diyas,
   elephants, a live countdown to `finale.countdownTo` and the family blessing.

**Ceremonies whose details are not final** (`events` in `wedding.js`): leave `start`/`end` as `null` and
give the `date` instead. The card then says "Time to be announced" and the calendars get an all-day,
tentative entry. A ceremony with a `route` (the baraats) shows "Departs Kunri" and "Arrives …" instead
of one time: `start` is the departure and `end` the arrival. Either can be filled in on its own: with
only the departure, the card shows it (the arrival still "to be announced") and the calendar entry
starts at the departure. `phere: true` shows the time as the phere
muhurat ("Muhurat: Phere · …"), and `hostedBy` adds a "Hosted by" line.

## Photos

Put files in `public/photos/` and reference them in `wedding.js` (`groomPhoto`, `bridePhoto`,
`gallery[].src`), e.g. `'photos/grouve.jpg'`. Until a portrait is added, the couple section shows a
small gilded arch with a marigold (groom) or lotus (bride) motif; the photo gallery only appears once
at least one gallery photo has a `src`, so guests never see "coming soon" tiles.

Ceremony illustrations: give an event an `image` in `wedding.js` (WebP plus a JPEG fallback in
`public/art/events/`, with its width, height and a description for screen readers; translate the
description in `wedding.i18n.js`). Pictures with a white background blend into the ivory card.

Coordinators whose number still contains `X` are hidden. If none have real numbers, the guide asks
guests to reply to whoever sent them the invitation (plus a "Message the family on WhatsApp" button
once `rsvp.whatsapp` is set).

## Maps

Each venue's `mapQuery` drives both the embedded map and the Get Directions button. Use a Plus Code
(`'5HF8+WMG, Kunri, Pakistan'`) or exact coordinates (`'25.1780,69.5660'`). A Google Maps pin link
(`maps.app.goo.gl/…`) can go in `mapUrl`: Get Directions then opens that pin. A venue whose `name` is
still `null` is left out of the Venues tabs until it is named (its ceremonies still say "Venue to be
announced"); with no `mapQuery` (and no `mapUrl`) a named venue shows "Directions to be announced" and a
placeholder instead of the map.

## RSVP delivery

Guests give their name and accept or decline. Guests who are coming also choose which wedding(s) they
will attend (`rsvp.weddings`), the number of guests (up to `rsvp.maxGuests`), their arrival date
(`rsvp.arrivalDates`, optional) and whether they need a pick-up (`rsvp.pickupFrom`); everyone can add a
message. The deadline (`rsvp.deadline`) is shown above the form. Every reply reaches the family by one
of three routes:

| `rsvp.endpoint` | `rsvp.whatsapp` | What happens |
| --- | --- | --- |
| set | any | Posted to your Google Sheet; the guest sees "Your reply has reached the family". If the Sheet can't be reached, the guest is offered WhatsApp instead. |
| `null` | set | The reply opens in WhatsApp, addressed to that number, ready to send (see the message below). |
| `null` | `null` | The reply opens in WhatsApp and the guest picks whom to send it to (whoever invited them). |

The WhatsApp message is written in the guest's language, for example:

```
🙏 RSVP — #JudwaaKiShaadi
Name: Sharma Family
Attending: Yes
Weddings: Grouve & Payal, Gulshan & Prena
Guests: 3
Arriving: Sat 16 Jan
Pickup: Hyderabad
Message: …
```

**Google Sheet setup:** follow the steps at the top of `rsvp/google-apps-script.gs` (create a Sheet →
Extensions → Apps Script → paste → run `setup` once → Deploy as a web app with access "Anyone" → copy
the `/exec` URL into `rsvp.endpoint`). The page sends a plain-text POST, which Apps Script accepts
without a CORS preflight. Each reply carries an id, so a guest who edits their reply updates their
row instead of adding one. Rows are written in English whatever language the guest used. Set
`NOTIFY_EMAIL` in the script to get an email per reply.

The same Sheet also counts visits (`src/analytics.js`, switch off with `rsvp.countVisits: false`):
one row each time someone opens the invitation (once per visit, so reloads don't count twice) with
the time, the personal-link name if there was one, new or returning device (a random id kept on the
phone), language and phone/computer. Opening the downloaded `.html` file on your own computer isn't
counted. The Sheet's tabs:

| Tab | What it shows |
| --- | --- |
| Summary | Live counts: invitation opens, different phones, personal links opened, replies, accepted, declined, guests coming, head count per wedding, pick-ups per town, last open / reply |
| RSVPs | One row per guest reply |
| Visits | One row per visit |
| Invitations | Each personal link: how often it was opened, when, and whether that guest has replied |

The couple names in the script (`WEDDINGS`) and the pick-up towns (`PICKUPS`) must match `wedding.js`
(`couples[].groom & couples[].bride`, and `rsvp.pickupFrom[].label`).

A hidden form field catches spam bots. A reply saved by an older version of the page (which only
stored it on the guest's phone) is detected and the guest is asked to send it again.

## Personal links & the opening doors

Every visit opens on the greeting card over a pair of carved doors. The card (invocation, names,
**Open the Invitation** and the language choice) is part of the page itself: the build renders it into
`index.html` in all three languages (`src/boot/`, the `staticGate` step in `vite.config.js`), so it is
on screen at once, before the rest of the page has loaded. A tap made before then is kept and acted on
as soon as the page is ready.

Tapping **Open the Invitation** swings the doors open (about 1.2 s) and starts the music (browsers only
allow music after a tap); **Open without music** stays silent. **Skip**, or a tap anywhere on the doors,
goes straight in. For visitors who prefer reduced motion the doors don't swing: the card just fades.

Add the guest's name (and party size) to the link to greet them personally:

```
https://your-site/?to=Sharma+Family&n=4
```

- `to`: shown as "Dear Sharma Family," on the doors and pre-filled as the RSVP name
- `n`: pre-fills the number of guests (capped at `rsvp.maxGuests`)
- `#invitation`, `#events`, `#venues`, `#rsvp`: open straight at that section

The name is remembered on the guest's phone and then removed from the address bar, so a link they
copy and forward doesn't greet someone else by their name.

Once past the opening scene, a dock at the bottom (Invite · Events · Venue · RSVP) jumps between sections; RSVP stays a bright pill
until the guest has replied on that device.

## Sharing on WhatsApp

1. `siteUrl` in `wedding.js` is the address where the card is published
   (`https://gulshan-kumar-ai.github.io/pamoora-wedding`). WhatsApp only shows the thumbnail when the image URL
   is absolute, so keep it up to date if the card moves (a `VITE_SITE_URL` variable overrides it).
2. After changing names or dates, run `npm run og` to regenerate `public/og-image.jpg` (the
   1200 × 630 preview) from the hero scene, copy it to the repository root, then publish (below).
3. The page title, description and preview tags are generated from `src/config/wedding.js` at build
   time, so they always match the invitation.

WhatsApp caches previews per URL; if an old preview sticks, share the link with a harmless query
string such as `?v=2`.

## Mobile & performance notes

Most guests open the link on a phone, usually from WhatsApp, so the card is built and tested phone-first
(iPhone SE to Pro Max, Android 280–412 px wide, phones held sideways, iPads, laptops and large screens,
on both Safari's engine, WebKit, and Chrome's, Chromium).

- The opening doors size their text by the screen's height, so "Open the Invitation" is on screen
  from a small iPhone to a laptop; phones held sideways (`short:` in Tailwind) get two columns, and
  the opening scene sets the names side by side.
- Every button and link is at least 44 px tall (Apple's minimum), hover effects only apply on devices
  with a mouse (no "stuck" highlights after a tap), and quick taps never trigger double-tap zoom.
- Fixed controls keep clear of the notch, the status bar and the home indicator (`env(safe-area-inset-*)`).
- No background blur behind fixed controls on phones (it stutters on cheaper Android phones); computers keep it.
- The opening card is in the page itself, so it shows before the app's script has loaded; fonts load
  without delaying the first paint.
- Countdown labels shorten (Hrs, Min, Sec) on narrow phones instead of being cut off.
- Older iPhones that don't know the `svh` unit get a `vh` fallback for every rule that uses it
  (a small PostCSS step in `postcss.config.js`).
- There is no service worker (on a weak connection its update checks put a script error in the
  console). A guest who still has the old one loses it, and the copies it kept, on their next visit.
- Pinned scenes use `svh` units, so the pinned scenes don't jump when the phone's address bar shows or hides.
- Ambient loops (diya flames, garlands, petals, lanterns) pause while their scene is off screen,
  and are switched off entirely for visitors who prefer reduced motion.
- On phones, loops inside the large full-screen art layers are frozen and heavy SVG shadows are
  skipped. The loops on small pieces (urn diyas, garlands, petals) keep the scene feeling alive.
- The root uses `overflow-x: clip` as a safety net; the layout itself has no horizontal overflow
  at 320–1440 px.
