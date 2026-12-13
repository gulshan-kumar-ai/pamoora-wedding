RADHA-KRISHNA INVITATION: PICTURES AND MUSIC
============================================

Put these files in this folder, with exactly these names. Each picture can be
.webp, .jpg or .png (for example rk-cover.jpg). Until a picture is here, or if
it fails to load, the card shows gold line-art in its place, so it always looks
complete.

  rk-cover         Radha & Krishna standing: Krishna with his flute and
                   peacock-feather crown, Radha in a mauve-pink lehenga
                   (portrait, about 900 x 1200). Shown in the arch on the cover.
  rk-envelope-art  Krishna playing the flute, Radha leaning on his shoulder,
                   lotuses around them. Shown in the round gold frame on the
                   envelope flap, and in the window under the pink drapes on
                   "The Wedding" page. Keep the couple near the middle: both
                   spots crop the edges.
  rk-mandap        The couple under a floral mandap on a lake of floating diyas
                   (landscape, about 1200 x 700). Top of the Venues page.
  rk-lotus-pond    A glowing lotus pond with diyas: a wide header strip
                   (landscape, about 1200 x 400). Top of "Our Families".
  rk-venue         A dreamy garden pavilion at dusk with lamps
                   (landscape, about 1200 x 750). Bottom of the Venues page.
  music.mp3        This card's music. It plays by default, from the guest's
                   first tap (browsers allow sound only after one), until they
                   turn it off with the gold music button. Until this file is
                   here, the main card's raga plays instead (musicFallback in
                   RK_CONFIG), with its credit on the last page.

Pictures load faster on phones when they are small: .webp is the smallest
kind; aim for under about 200 KB each, about 900 pixels wide for rk-cover
and 800 for the others.

The card's own page and link
  This card is separate from the main card: it has its own page, .../invitation/
  (what the Share button sends). `npm run release` builds the page from
  rk-invite/index.html (beside src/) and puts it in this folder's published
  copy, next to these files. WhatsApp shows its preview: the names and
  rk-share.jpg.
  rk-share.jpg     The preview picture: 1200 x 630, JPEG, under 300 KB.

Names, dates, events, venues, Maps links and the RSVP number are all in
RK_CONFIG at the top of src/rk-invite/RadhaKrishnaInvite.jsx. The QR codes are
made from each venue's mapsLink there, so changing a link changes its QR code.
