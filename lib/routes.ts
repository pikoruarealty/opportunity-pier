/** Every public page. `updated` is the day its content last really changed: search engines ignore dates that always say "today". */
export const routes: { path: string; updated: string; priority: number; images?: string[] }[] = [
  { path: '', updated: '2027-01-01', priority: 1, images: ['/img/perspective-l.webp', '/img/sunset-l.webp', '/img/night-l.webp', '/img/retail-l.webp', '/img/executive-cabin-l.webp', '/img/corporate-l.webp', '/img/cafe-l.webp', '/img/side-l.webp'] },
  { path: '/offices', updated: '2027-01-01', priority: 0.9, images: ['/img/office-l.webp'] },
  { path: '/corporate-offices', updated: '2027-01-01', priority: 0.9, images: ['/img/corporate-l.webp'] },
  { path: '/price-and-floor-plans', updated: '2027-01-01', priority: 0.9 },
  { path: '/retail', updated: '2027-01-02', priority: 0.8, images: ['/img/retail-l.webp'] },
  { path: '/restaurant-space', updated: '2026-12-29', priority: 0.8, images: ['/img/sunset-l.webp'] },
  { path: '/location', updated: '2027-01-01', priority: 0.8 },
  { path: '/about', updated: '2027-01-01', priority: 0.7 },
  { path: '/contact', updated: '2027-01-01', priority: 0.7 },
  { path: '/guides/saleable-area-vs-carpet-area', updated: '2026-12-29', priority: 0.6 },
  { path: '/guides/leasehold-vs-freehold-office', updated: '2026-12-29', priority: 0.6 },
  { path: '/guides/office-size-for-your-team', updated: '2026-12-30', priority: 0.6 },
  { path: '/guides/buying-an-office-in-ahmedabad', updated: '2027-01-02', priority: 0.6 },
  { path: '/privacy', updated: '2026-12-30', priority: 0.2 },
]
