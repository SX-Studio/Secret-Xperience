// Private spas, love rooms and suites shown on /rentals. Owner-curated
// (2026-12-13, from Instagram profiles and websites the owner shared). Facts
// come from each venue's own website or post; `source` says which. These venues
// take bookings on their own site — we only link out, we never take payment.
// Photos in /public/spaces: the venue's own share/hero image where its site
// has one, otherwise a crop of the owner's screenshot of the venue's post.

export interface PrivateSpace {
  slug: string
  name: string
  city?: string
  region?: string
  /** Left out when the venue's own pages do not say where it is — never guessed. */
  country?: 'BE' | 'NL' | 'FR' | 'DE'
  kind: string
  blurb: string
  features: string[]
  price?: string
  url?: string
  instagram?: string
  source: string
}

export const PRIVATE_SPACES: PrivateSpace[] = [
  {
    slug: 'theriver', name: 'The River', city: 'Dilbeek', region: 'Near Brussels', country: 'BE',
    kind: 'Private luxury spa',
    blurb: 'Three exclusive wellness spaces with a private pool, for a couple or a group of friends.',
    features: ['Private pool', 'Jacuzzi', 'Sauna', 'Hammam'],
    url: 'https://www.theriver.be/', instagram: 'theriverluxuryspa', source: 'theriver.be',
  },
  {
    slug: 'intense', name: 'INTENSE', city: 'Manage', region: 'Hainaut', country: 'BE',
    kind: 'Private wellness manor',
    blurb: 'A private wellness manor 30 minutes from Brussels: nine spaces by day, three suites by night.',
    features: ['Jacuzzi', 'Heated pool', 'Sauna', 'Overnight suites'],
    url: 'https://intense-experience.be/', source: 'intense-experience.be',
  },
  {
    slug: 'acanthus-rooms', name: 'Acanthus Private Rooms', city: 'Harelbeke', region: 'West Flanders', country: 'BE',
    kind: 'Private rooms',
    blurb: 'Four luxurious private rooms at the Acanthus club, for a whole night or a few hours, also when the club itself is closed.',
    features: ['Open 24/7', 'Bath & shower (rooms 1 & 4)', 'Shower (rooms 2 & 3)', 'Pay in cash on site'],
    price: 'Overnight on party nights (18:00–12:00): €110–€130 per room',
    url: 'https://www.kamerverhuur-acanthus.be/nl', source: 'acanthus.be (read 2027-01-02)',
  },
  {
    slug: 'saunaprive', name: 'Saunaprive.eu', city: 'Schaerbeek', region: 'Brussels', country: 'BE',
    kind: 'Private spa',
    blurb: 'A spa reserved entirely for you: pool, jacuzzi, sauna and steam bath. As a couple, with family or friends.',
    features: ['Pool', 'Jacuzzi', 'Sauna', 'Hammam', 'Steam bath'],
    price: '2 people · 2 hours · €100',
    url: 'https://saunaprive.eu/fr/reservation/', instagram: 'saunaprive.eu', source: 'saunaprive.eu + their Instagram post',
  },
  {
    slug: 'brusselssauna', name: 'Brussels Sauna', city: 'Brussels', country: 'BE',
    kind: 'Private spa',
    blurb: 'Private sessions with sauna, jacuzzi and pool, for 2, 3 or 4 hours.',
    features: ['Pool', 'Jacuzzi', 'Sauna'],
    price: 'From €100 · 2 people · 2 hours',
    url: 'https://brusselssauna.be/', instagram: 'brusselssauna', source: 'brusselssauna.be',
  },
  {
    slug: 'orchidee', name: 'Orchidee Exclusive Wellness', city: 'Dilsen', region: 'Limburg', country: 'BE',
    kind: 'Private wellness',
    blurb: 'Private wellness in Limburg: pool, sauna and jacuzzi, just for you.',
    features: ['Pool', 'Sauna', 'Jacuzzi'],
    url: 'https://booking.wellness-orchidee.be/', instagram: 'wellnessorchidee', source: 'wellness-orchidee.be',
  },
  {
    slug: 'alhambra', name: 'Spa Alhambra', city: 'Purmerend', country: 'NL',
    kind: 'Private spa',
    blurb: 'Your own private spa and sauna in a luxurious setting.',
    features: ['Jacuzzi', 'Sauna', 'Lounge'],
    url: 'https://www.spa-alhambra.nl/', instagram: 'spa_alhambra', source: 'spa-alhambra.nl',
  },
  {
    slug: 'reehorst', name: 'Hotel ReeHorst', city: 'Ede', region: 'Near the Veluwe', country: 'NL',
    kind: 'Hotel suites',
    blurb: 'XXL bubble-bath suites — one of them with a secret room.',
    features: ['XXL bubble bath', 'Suite', 'Secret room'],
    url: 'https://hotelreehorst.nl/', instagram: 'hotelreehorst', source: 'hotelreehorst.nl + their Instagram post',
  },
  {
    slug: 'fireroom', name: 'Fire Room', city: 'Montargis', region: '1.5 h from Paris', country: 'FR',
    kind: 'Love room',
    blurb: 'A romantic, immersive suite for couples, with a BDSM room and its accessories.',
    features: ['Jacuzzi', 'Massage table', 'BDSM room'],
    url: 'https://www.airbnb.com/h/fireroom-montargis', instagram: 'fireroom.montargis', source: 'Airbnb listing + their Instagram',
  },
  {
    slug: 'cocons', name: "Les Cocons d'Alex", city: 'Salon-de-Provence', country: 'FR',
    kind: 'Love rooms',
    blurb: 'Two love rooms: Cinéma Room, with a 3 m private cinema and balneo jacuzzi, and Cocon des Îles.',
    features: ['Private cinema', 'Balneo jacuzzi', '2 suites'],
    url: 'https://www.lescoconsdalex.fr/', instagram: 'lex.immo13300', source: 'lescoconsdalex.fr',
  },
  {
    slug: 'tantra', name: 'TANTRA Love Room & Spa',
    kind: 'Love room & spa',
    blurb: 'A love room with jacuzzi, a fully equipped BDSM room and a separate bedroom.',
    features: ['Jacuzzi', 'BDSM room', 'Air conditioning'],
    url: 'https://tantraloveroom.com/', source: 'tantraloveroom.com (owner screenshot)',
  },
  {
    slug: 'lalogesuite', name: 'La Loge Suite',
    kind: 'Romantic suite',
    blurb: 'A romantic suite with jacuzzi and infrared sauna.',
    features: ['Jacuzzi', 'Infrared sauna', 'Romantic suite'],
    instagram: 'lalogesuite', source: 'their Instagram post',
  },
  {
    slug: 'emotion', name: 'Emotion Apartments', city: 'Vlotho', region: 'NRW', country: 'DE',
    kind: 'Themed apartments',
    blurb: 'Time for two, exclusively for couples: themed worlds with whirlpool and sauna.',
    features: ['Whirlpool', 'Sauna', 'Themed rooms', 'Couples only'],
    url: 'https://taplink.cc/emotionapartments_', instagram: 'emotionapartments_', source: 'their Instagram profile',
  },
  {
    slug: 'prestige', name: 'Prestige Club Escapes',
    kind: 'Themed rooms',
    blurb: 'Rooms to choose from as a couple, with a private pool and a pole.',
    features: ['Private pool', 'Pole', 'Themed rooms'],
    instagram: 'prestigeclubescapes', source: 'their Instagram post',
  },
]
