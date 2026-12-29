import InfoPage, { Cards, LinkCards, Plan, Section, Specs } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Corporate Offices',
  slug: 'corporate-offices',
  description: 'Corporate offices of 6,500 to 16,000 sq ft on floors 9 to 16 of The Opportunity Pier, on the Sabarmati Riverfront in Ahmedabad. Floor plan and details.',
}
export const metadata = pageMeta({ ...meta, title: 'Corporate Office Space in Ahmedabad, 6,500 sq ft+' })

const specs = [
  ['Floors', '9 to 16'],
  ['Office sizes', '6,500 to 16,000 sq ft saleable'],
  ['Floor plate', 'About 90,000 sq ft saleable'],
  ['Refuge areas', '11th and 15th floors'],
  ['Elevators', '12 high-speed, including service'],
  ['Car parks', '410, with visitor parking'],
  ['Two-wheeler spaces', '250'],
  ['On the 17th floor', 'Common gym, cafeteria and three restaurants'],
] as const

const checks = [
  ['Usable area, not only saleable area', 'Ask for the built-up and carpet area of each office. At The Opportunity Pier the saleable area is twice the built-up area.'],
  ['One level or several', 'A team on one floor needs no internal stairs and meets more often. Check how much space you can get on a single level.'],
  ['What you must fit out yourself', 'Here, floors, toilets and painted walls are finished. Air-conditioning, false ceiling, lights and fixtures are your own cost.'],
  ['How people arrive', 'Count car parks, two-wheeler spaces and lifts, and check the distance to the metro. The Old High Court interchange is about 1.1 km away.'],
] as const

const faqs: Faqs = [
  ['How large are the corporate offices?', 'They range from 6,500 to 16,000 sq ft saleable area, on floors 9 to 16.'],
  ['Can a company take a whole floor?', 'The floor plate is about 90,000 sq ft saleable. Please ask the sales team which combinations are available.'],
  ['Is the property freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
  ['Is air-conditioning included?', 'No. Buyers purchase and install their own indoor and outdoor units. Copper piping between the allocated outdoor-unit spaces and each premises is provided.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Corporate Office Space<br />on Ahmedabad’s Riverfront</>}
      lead="Floors 9 to 16 of The Opportunity Pier are planned for companies that need a large office on one level: 6,500 to 16,000 sq ft saleable area each, on a floor plate of about 90,000 sq ft."
      ctas={[{ href: '/contact', label: 'Request Availability' }, { href: '/offices', label: 'Smaller Offices' }]}
      faqTitle="Corporate office questions"
      faqs={faqs}
      closing="Planning a head office or a larger team? Share your headcount and we will suggest a configuration."
      closingLabel="Talk to the Team"
    >
      <Section title="Corporate floors at a glance"><Specs rows={specs} /></Section>
      <Section title="Corporate floor plan" alt>
        <Plan name="plan-corporate" size={[1031, 287]} alt="9th floor corporate office plan of The Opportunity Pier" caption="9th floor plan. River side at the top, road side at the bottom. Indicative layout." />
      </Section>
      <Section title="What to compare when you choose a corporate office"><Cards items={checks} /></Section>
      <Section title="Read next" alt>
        <LinkCards items={[
          ['/guides/saleable-area-vs-carpet-area', 'Saleable or carpet area', 'How to compare the usable space of two offices.'],
          ['/guides/leasehold-vs-freehold-office', 'Leasehold or freehold', 'What a 99-year land lease means for a buyer.'],
          ['/location', 'Location', 'Metro, stations, airport and business hotels nearby.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
