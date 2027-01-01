// Featured venues: a venue with its own banner (homepage, /nightlife, /venues)
// and its own page at /venues/<slug>.
//
// Business details only, taken from the venue's own public channels — never a
// person's name. Photos and videos are shown only when the venue supplied the
// files or agreed to their use: put photos in /public/ads/featured/<slug>/ and
// list them under `photos`; list public post URLs under `videos`. `reel` is a link to the venue's
// Instagram reel; the video itself is not copied.

export interface FeaturedVenue {
  slug: string
  name: string
  kind: string
  tagline: string
  intro: string[]
  city: string
  country: string
  street: string
  postcode: string
  phone: string
  phoneHref: string
  email: string
  website: string
  /** Mon … Sun, as the venue publishes them. */
  hours: { day: string; open: string; close: string }[]
  themeDays: { day: string; title: string; text: string }[]
  highlights: { icon: string; title: string; text: string }[]
  socials: { label: string; handle: string; href: string; icon: string }[]
  media: { label: string; text: string; href: string; icon: string }[]
  photos: { src: string; alt: string }[]
  videos: { title: string; href: string; platform: string }[]
  /** Instagram reel linked from the banner and the page (opens on Instagram). */
  reel?: string
  /** Promo video hosted on this site, with the still shown before it plays. */
  promoVideo?: { src: string; poster: string }
  /** Where and when the details were read. */
  source: string
}

export const FEATURED_VENUES: FeaturedVenue[] = [
  {
    slug: 'saunaclub-le-grand',
    name: 'Saunaclub Le Grand',
    kind: 'Sauna club · 18+',
    tagline: 'Where fantasies become reality.',
    intro: [
      'Saunaclub Le Grand is an adult sauna club in Zundert, in the south of the Netherlands, a few minutes from the Belgian border and within easy reach of Antwerp and Breda.',
      'The club combines sauna and wellness with nightlife, is open seven days a week from 11:00, and gives every day of the week its own theme.',
    ],
    city: 'Zundert',
    country: 'Netherlands',
    street: 'Meirseweg 25',
    postcode: '4881 DH',
    phone: '+31 (0)76 720 02 11',
    phoneHref: 'tel:+31767200211',
    email: 'info@saunaclublegrand.nl',
    website: 'https://saunaclublegrand.nl',
    hours: [
      { day: 'Monday', open: '11:00', close: '23:00' },
      { day: 'Tuesday', open: '11:00', close: '23:00' },
      { day: 'Wednesday', open: '11:00', close: '23:00' },
      { day: 'Thursday', open: '11:00', close: '01:00' },
      { day: 'Friday', open: '11:00', close: '02:00' },
      { day: 'Saturday', open: '11:00', close: '02:00' },
      { day: 'Sunday', open: '11:00', close: '23:00' },
    ],
    themeDays: [
      { day: 'Monday', title: 'Sexy Monday', text: 'Lingerie, lace and high heels.' },
      { day: 'Tuesday', title: 'Naked Tuesday (FKK)', text: 'Naturist theme day. Taking part is voluntary.' },
      { day: 'Wednesday', title: 'Fantasy Wednesday', text: 'Nurses, secretaries, police officers and other creative outfits.' },
      { day: 'Thursday', title: 'Elegant Ladies Night', text: 'Elegant dresses, stockings and high heels.' },
      { day: 'Friday', title: 'Red Passion Friday', text: '' },
      { day: 'Saturday', title: 'Luxury Saturday', text: '' },
    ],
    highlights: [
      { icon: 'ti-flame', title: 'Sauna & wellness', text: 'Sauna, wellness and nightlife under one roof.' },
      { icon: 'ti-calendar-star', title: 'A theme every day', text: 'Weekly theme days, from Sexy Monday to Luxury Saturday.' },
      { icon: 'ti-movie', title: 'Seen on Prime Video', text: 'The club features in the 2026 documentary series “Seks, Zweet en Tranen”.' },
      { icon: 'ti-gift', title: 'Gift vouchers & webshop', text: 'Vouchers, bathrobes and more in the club’s own webshop.' },
    ],
    socials: [
      { label: 'Instagram', handle: '@saunaclublegrand', href: 'https://www.instagram.com/saunaclublegrand/', icon: 'ti-brand-instagram' },
      { label: 'X', handle: '@saunaclublg', href: 'https://x.com/saunaclublg', icon: 'ti-brand-x' },
    ],
    media: [
      { label: 'Prime Video', text: '“Seks, Zweet en Tranen” — documentary series about entrepreneurs in the Dutch adult industry (2026, 16+).', href: 'https://www.primevideo.com/', icon: 'ti-device-tv' },
      { label: 'Webshop', text: 'Gift vouchers and bathrobes for your visit.', href: 'https://saunaclublegrand.nl', icon: 'ti-shopping-bag' },
    ],
    photos: [
      { src: '/ads/featured/saunaclub-le-grand/bar.webp', alt: 'The bar at Saunaclub Le Grand' },
      { src: '/ads/featured/saunaclub-le-grand/pool.webp', alt: 'Outdoor swimming pool' },
      { src: '/ads/featured/saunaclub-le-grand/jacuzzi.webp', alt: 'Outdoor jacuzzis' },
      { src: '/ads/featured/saunaclub-le-grand/sauna.webp', alt: 'Sauna' },
      { src: '/ads/featured/saunaclub-le-grand/room.webp', alt: 'Private room' },
    ],
    videos: [],
    reel: 'https://www.instagram.com/reel/DhVebADzIig/',
    promoVideo: { src: '/ads/featured/saunaclub-le-grand/promo.mp4', poster: '/ads/featured/saunaclub-le-grand/bar.webp' },
    source: "Venue's own website and social channels, read 2027-01-01",
  },
]

export function featuredVenue(slug: string): FeaturedVenue | undefined {
  return FEATURED_VENUES.find(v => v.slug === slug)
}
