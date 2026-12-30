import InfoPage, { Cards, LinkCards, Plan, Section, Specs } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Office Spaces',
  slug: 'offices',
  description: 'River-view office space at The Opportunity Pier, Ahmedabad: 1,500 to 4,000 sq ft offices on floors 3 to 8, corporate floors on 9 to 16. See sizes and plans.',
}
export const metadata = pageMeta({ ...meta, title: 'Office Space on Sabarmati Riverfront, Ahmedabad' })

const specs = [
  ['Office floors', 'Floors 3 to 8'],
  ['Office sizes', '1,500 to 4,000 sq ft saleable'],
  ['Corner offices', 'Around 4,000 sq ft, with river views'],
  ['Corporate floors', 'Floors 9 to 16, 6,500 to 16,000 sq ft'],
  ['Floor plate', 'About 90,000 sq ft saleable'],
  ['Building', 'Ground plus 17 floors, 66.13 m (217 ft) tall'],
  ['Parking', '410 cars and 250 two-wheelers, 4 basements'],
  ['Elevators', '12 high-speed, including service'],
] as const

const features = [
  ['The river from your desk', 'The building stands directly on the waterfront, and its glazed front runs for 130 metres (427 ft) along the river.'],
  ['A terrace on the 3rd floor', 'The 3rd floor has a landscaped terrace overlooking the Sabarmati.'],
  ['Gym, cafeteria and restaurants', 'A common gym and cafeteria are on the 17th floor, next to three restaurants with terrace seating.'],
  ['Building systems', 'CCTV and access control, a building management system, high-speed fibre, and power backup for the common areas.'],
  ['Parking for staff and visitors', 'Four basements with smart parking management, a provision for EV charging, and visitor parking with a drop-off.'],
] as const

const fit = [
  ['A smaller team: from 1,500 sq ft', 'The smallest office is about 750 sq ft built-up. That is room for about 7 people if each has 100 sq ft.'],
  ['A larger team: around 4,000 sq ft', 'About 2,000 sq ft built-up, or room for about 20 people at 100 sq ft each. The corner offices are this size, with river views.'],
  ['More than that: from 6,500 sq ft', 'Corporate offices on floors 9 to 16 go up to 16,000 sq ft on one level.'],
] as const

const faqs: Faqs = [
  ['What is the smallest office at The Opportunity Pier?', 'Offices start from 1,500 sq ft saleable area. Individual offices go up to about 4,000 sq ft, and corporate offices from 6,500 to 16,000 sq ft.'],
  ['What does an office cost?', 'Prices depend on the floor, size and position of the unit. The sales team shares the current price and availability on enquiry.'],
  ['Can I visit before I decide?', 'Yes. Send an enquiry and ask for a site visit. The sales team arranges a time and shares the exact directions.'],
  ['Which papers should I ask for?', 'Ask for the land lease and the sale documents. Have a property lawyer read them before you decide.'],
  ['Is the property freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
  ['Is air-conditioning included?', 'No. Buyers purchase and install their own indoor and outdoor units. Copper piping between the allocated outdoor-unit spaces and each premises is provided.'],
  ['What is included at handover?', 'Finished floors, finished toilets and painted walls are included. Air-conditioning, false ceiling, lights and fixtures are not.'],
  ['How much parking is there?', 'There are 410 car parks and 250 two-wheeler spaces across four basements, with visitor parking and a drop-off.'],
  ['Is the building IGBC or LEED certified?', 'No certification has been announced on this website. Please ask the sales team for the current status.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Office Space on the<br />Sabarmati Riverfront, Ahmedabad</>}
      lead="The Opportunity Pier has individual offices of 1,500 to 4,000 sq ft on floors 3 to 8, and corporate offices of 6,500 to 16,000 sq ft on floors 9 to 16. Every level overlooks the river. Sizes are saleable area. Current prices and site visits are on enquiry."
      ctas={[{ href: '/contact', label: 'Request Availability' }, { href: '/price-and-floor-plans', label: 'Sizes and Floor Plans' }]}
      faqTitle="Office questions"
      faqs={faqs}
      closing="Tell us the size you need and we will share what is available."
      closingLabel="Get Availability and Pricing"
    >
      <Section title="Office specifications"><Specs rows={specs} /></Section>
      <Section title="Which size fits your team?" alt><Cards items={fit} /></Section>
      <Section title="What a working day here includes"><Cards items={features} /></Section>
      <Section title="Typical office floor plan" alt>
        <Plan name="plan-office" size={[1036, 275]} alt="6th floor office plan of The Opportunity Pier" caption="6th floor plan, typical of floors 5 to 7. River side at the top, road side at the bottom. Indicative layout." />
      </Section>
      <Section title="Compare spaces, and read before you visit">
        <LinkCards items={[
          ['/corporate-offices', 'Corporate offices', '6,500 to 16,000 sq ft on floors 9 to 16, for companies that want to stay on one level.'],
          ['/retail', 'High-street retail', 'Shops from 1,500 sq ft on the ground, 1st and 2nd floors.'],
          ['/location', 'Location', 'Distances to the metro, stations, airport, hotels and hospitals.'],
          ['/guides/office-size-for-your-team', 'How much space do you need?', 'Team sizes from 10 to 50 people, converted to saleable area.'],
          ['/guides/saleable-area-vs-carpet-area', 'Saleable or carpet area', 'How to compare the usable space of two offices.'],
          ['/guides/leasehold-vs-freehold-office', 'Leasehold or freehold', 'What a 99-year land lease means for a buyer.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
