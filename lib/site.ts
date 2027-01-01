/**
 * Publication details that the supplied documents do not settle.
 * Each stays hidden on the site until a confirmed value is entered here.
 */
export const site = {
  name: 'The Opportunity Pier',
  /** Other names people search for. Also told to Google as the site's alternate names. */
  alternateNames: ['Opportunity Pier', 'Oppier'],
  url: (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === 'production' ? 'https://www.oppier.in' : 'http://localhost:4318')).replace(/\/$/, ''),
  phone: null as string | null,
  whatsapp: null as string | null,
  email: null as string | null,
  rera: null as string | null,
  /** The line from the brochure, under the headline on the first screen. */
  tagline: 'The first private development on the Sabarmati Riverfront',
  /** Google Analytics 4 measurement ID. It is public. The privacy notice (app/privacy) mentions Google Analytics. */
  ga4: 'G-WPQBVEZMS8',
}
