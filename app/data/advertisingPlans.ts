// The advertising plans, in one place. The advertise page, the city pages and the
// Terms all quote from here so they cannot drift apart again.
//
// A listing is free. Featured and Slider are paid placements arranged with the team
// (via /contact) — they are not bought with tokens. Tokens are a separate thing:
// they are sold on the store and spent only on tips during live shows.

export type AdvertisingPlan = {
  name: string; price: string; period: string; desc: string
  cta: string; ctaHref: string; ctaStyle: string; highlight?: boolean
  features: string[]; missing: string[]
}

export const ADVERTISING_PLANS: AdvertisingPlan[] = [
  {
    name: 'Basic',
    price: '€0',
    period: 'to get started',
    desc: 'Create your profile and go live for free.',
    cta: 'Create free profile',
    ctaHref: '/login',
    ctaStyle: 'ghost',
    features: [
      'Full profile with photos',
      'Listed in search results',
      'Booking requests',
      'Encrypted messaging',
      'Identity verification',
      'Stays live for free — no expiry',
    ],
    missing: ['Priority placement', 'Homepage slider', 'Featured badge'],
  },
  {
    name: 'Featured',
    price: '€29',
    period: 'for 7 days',
    desc: 'Gold-bordered card, priority placement in every category and search page.',
    cta: 'Contact us',
    ctaHref: '/contact',
    ctaStyle: 'gold',
    highlight: true,
    features: [
      'Everything in Basic',
      'Gold ✦ Featured badge',
      'Priority in search & category pages',
      'Booking calendar',
      'Analytics dashboard',
      'Client reviews',
    ],
    missing: ['Homepage slider placement'],
  },
  {
    name: 'Slider',
    price: '€79',
    period: 'for 30 days',
    desc: 'Appear in the homepage featured slider — maximum visibility to every visitor.',
    cta: 'Contact us',
    ctaHref: '/contact',
    ctaStyle: 'gold',
    features: [
      'Everything in Featured',
      'Homepage featured slider',
      'Top of every category page',
      'Featured city pages',
      'Maximum exposure for 30 days',
    ],
    missing: [],
  },
]
