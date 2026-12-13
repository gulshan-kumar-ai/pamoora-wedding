/**
 * ─────────────────────────────────────────────────────────────
 *  RADHA-KRISHNA INVITATION: a card of its own, separate from the main card, on its
 *  own page and link: invitation/ (built from rk-invite/index.html, beside src; see scripts/release.mjs).
 *  Every name, date and place it shows comes from RK_CONFIG (just below), which
 *  holds the same details as the main card. Edit them here.
 *  Pictures and music go in public/rk-invite/ (see README.txt there).
 * ─────────────────────────────────────────────────────────────
 */
export const RK_CONFIG = {
  mantra: '॥ Shree Radha Krishnaya Namah ॥',

  // A double wedding: the twin grooms and their brides, in the same order as the main card.
  //   groom / bride          the names in script on the envelope, cover, families and closing pages
  //   groomFull / brideFull  full names with titles, on the families page
  couples: [
    { groom: 'Grouve', groomFull: 'Dr. Grouve Kumar (Gaurav)', bride: 'Payal', brideFull: 'Dr. Payal Kumari', brideParents: 'Seth Kelash Harani' },
    { groom: 'Gulshan', groomFull: 'Engr. Gulshan Kumar', bride: 'Prena', brideFull: 'Dr. Prena Kumari', brideParents: 'Seth Tarachand Dedha' },
  ],

  // The grooms' parents, who send the invitation, and their words
  hosts: 'Mr. & Mrs. Prem U. Pamoora',
  invitation:
    'With the blessings of ancestors and grace of the Almighty, we cordially invite you to join us for the Wedding Ceremony of our beloved Sons.',

  // Events that share a date are listed under one heading; `who` adds a line under the name.
  // icon: 'wedding' (kalash) | 'haldi' | 'mehndi' | 'sangeet' | 'diya' | 'feast' | 'horse'
  events: [
    { name: 'Lagan Sohan', icon: 'wedding', date: 'Sunday, 17 January 2027', time: '10:00 AM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Lunch', icon: 'feast', date: 'Sunday, 17 January 2027', time: '1:00 PM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Haldi Carnival', icon: 'haldi', date: 'Sunday, 17 January 2027', time: '3:00 PM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Lagan Dinner', icon: 'feast', date: 'Sunday, 17 January 2027', time: '8:00 PM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Grouve Vinayak', icon: 'diya', date: 'Monday, 18 January 2027', time: '9:00 AM', venue: 'Pamoora House, Kunri' },
    { name: 'Pre-Wedding Party', icon: 'sangeet', date: 'Monday, 18 January 2027', time: '12:00 PM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Rasam Ghori', icon: 'horse', date: 'Monday, 18 January 2027', time: '5:00 PM', venue: 'Pamoora House, Kunri' },
    { name: 'Mehndi Dinner', icon: 'feast', date: 'Monday, 18 January 2027', time: '8:00 PM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Mehndi & Sangeet Night', icon: 'mehndi', date: 'Monday, 18 January 2027', time: '10:00 PM', venue: 'Alfateh Marriage Hall, Kunri' },
    { name: 'Baraat Breakfast', icon: 'feast', date: 'Wednesday, 20 January 2027', time: '9:00 AM', venue: 'Pamoora House, Kunri' },
    { name: 'Baraat Departure', who: 'Dr. Grouve Kumar (Gaurav)', icon: 'horse', date: 'Wednesday, 20 January 2027', time: '11:00 AM', venue: 'Pamoora House, Kunri → Mithi' },
    { name: 'Gulshan Vinayak', icon: 'diya', date: 'Saturday, 30 January 2027', time: '11:00 AM', venue: 'Pamoora House, Kunri' },
    { name: 'Baraat Departure', who: 'Engr. Gulshan Kumar', icon: 'horse', date: 'Sunday, 31 January 2027', time: '11:00 AM', venue: 'Pamoora House, Kunri → Karachi' },
  ],

  // The wedding day (the date block on "The Wedding" page)
  wedding: {
    day: 'Monday',
    date: '18',
    month: 'January 2027',
    time: '', // no hour is set for the day as a whole: while this is '', the date block shows `place`
    place: 'Kunri',
    line: 'Your presence will make the celebrations complete.',
    // The countdown runs to this moment (date, time and time-zone offset), the same as the main card's
    countdownTo: '2027-01-18T12:00:00+05:00',
  },

  // mapsLink: the Google Maps directions the main card opens for the same place. Each QR code encodes it.
  venues: [
    {
      name: 'Alfateh Marriage Hall',
      city: 'Kunri, District Umerkot, Sindh',
      mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Alfateh%20Marriage%20Hall%2C%20Kunri%2C%20Sindh%2C%20Pakistan',
    },
    {
      name: 'Pamoora House',
      city: 'Kunri, District Umerkot, Sindh',
      mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=5HF8%2BWMG%2C%20Kunri%2C%20Pakistan',
    },
  ],

  closing: {
    blessing: 'With warm regards',
    family: 'The Pamoora & Ratnani Pariwar',
    hashtag: '#JudwaaKiShaadi',
  },

  rsvp: {
    // A WhatsApp number in international format, or a form link (e.g. 'https://forms.gle/...').
    // Set to '' to hide the RSVP button.
    link: '+92 300 3300546', // Prem U. Pamoora
    note: 'Kindly respond by 31 December 2026',
  },

  // The "Share" button on the last page sends this card's own link, the page it is on. WhatsApp shows
  // the painting and the names as its preview (the tags in rk-invite/index.html). On the live site the
  // button works the address out by itself; `url` is used when the card is opened from a file on disk.
  // If the site moves to another address, change it here and the addresses in rk-invite/index.html.
  share: {
    url: 'https://gulshan-kumar-ai.github.io/pamoora-wedding/invitation/',
  },

  // The files in public/rk-invite/. They sit in the same folder as this card's page, so their
  // names need no folder and no leading /, which also works from a file on disk.
  // The music plays by default (from the guest's first tap: browsers allow sound only after one)
  // until they turn it off with the music button. This card's own track, once it is there:
  music: 'music.mp3',
  // Until then, the main card's raga plays, and the last page shows its credit (its licence asks for
  // it). Set musicFallback to null to have no music until music.mp3 is there.
  musicFallback: {
    src: '../audio/ambient.mp3',
    title: 'Raga Kaushi Kanra',
    artist: 'Ranjit Makkuni (sitar) & Akram Khan (tabla)',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    source: 'https://commons.wikimedia.org/wiki/File:RanjitMakkuniRagaKaushiKanra.ogg',
  },
  // Names without an extension: .webp, .jpg and .png are tried in that order. Until a picture
  // is there (or if it fails to load), the card shows gold line-art in its place.
  images: {
    cover: 'rk-cover',
    envelopeArt: 'rk-envelope-art',
    mandap: 'rk-mandap',
    lotusPond: 'rk-lotus-pond',
    venue: 'rk-venue',
  },
};
