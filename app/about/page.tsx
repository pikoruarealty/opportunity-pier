import InfoPage, { LinkCards, Section, Specs } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'About',
  slug: 'about',
  description: 'The Opportunity Pier, or Oppier, is a commercial tower on the Sabarmati Riverfront in Ahmedabad by E-City Ventures and Suncity Projects. Facts and team.',
}
export const metadata = pageMeta({ ...meta, title: 'About The Opportunity Pier (Oppier), Ahmedabad' })

const facts = [
  ['Location', 'Sabarmati Riverfront, Ahmedabad'],
  ['Spaces', 'Offices, retail and terrace dining'],
  ['Saleable area', '11.75 lakh sq ft'],
  ['Height', '66.13 m (217 ft), ground plus 17 floors'],
  ['Width', '130 m (427 ft) along the river'],
  ['Basements', 'Four'],
  ['Developers', 'E-City Ventures and Suncity Projects Pvt. Ltd.'],
  ['Land', 'Leased for 99 years from January 2027'],
] as const

const faqs: Faqs = [
  ['What is Oppier?', 'Oppier is the short name of The Opportunity Pier, a commercial tower on the Sabarmati Riverfront in Ahmedabad. Its website is oppier.in.'],
  ['Who is developing The Opportunity Pier?', 'E-City Ventures and Suncity Projects Pvt. Ltd.'],
  ['Who is the architect?', 'Blocher Partners. Ducon Consultants is the structural consultant and Aashir Engineering the MEPF consultant.'],
  ['Is the land freehold or leased?', 'The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1="About The Opportunity Pier"
      lead="The Opportunity Pier, Oppier for short, is a commercial tower on the Sabarmati Riverfront in Ahmedabad. It brings offices, high-street retail and terrace dining together in one building, 130 metres (427 ft) wide and 66.13 metres (217 ft) tall."
      faqTitle="About the project"
      faqs={faqs}
      closing="Learn more about The Opportunity Pier from the sales team."
    >
      <Section title="The project at a glance"><Specs rows={facts} /></Section>
      <section className="ip-section ip-alt">
        <div className="wrap ip-prose">
          <h2 className="ip-h2">The building</h2>
          <p>The tower stands directly on the waterfront, and every level overlooks the Sabarmati. Shops line the road on the lower three floors, offices fill floors 3 to 16, and three restaurants with terraces take the 17th floor.</p>
          <p>Copper bands run along the 130-metre (427 ft) glazed front. Architecture is by Blocher Partners, structure by Ducon Consultants, and mechanical, electrical, plumbing and fire engineering by Aashir Engineering.</p>
          <h2 className="ip-h2" style={{ marginTop: '48px' }}>The developers</h2>
          <p><strong>E-City Ventures</strong> was established in 1999 and is based in Mumbai. It developed the Fun Republic malls and works with more than 400 retail, food and lifestyle operators. In Ahmedabad it developed The Bungalows.</p>
          <p><strong>Suncity Projects</strong> has more than 30 years of experience in townships, residences, malls and offices, with over 54 projects in 17 cities. Its commercial work includes Horizon Tower in Jaipur and Suncity Business Tower in Gurugram.</p>
        </div>
      </section>
      <Section title="Explore the project">
        <LinkCards items={[
          ['/', 'The Opportunity Pier', 'The project’s main page, with images and all amenities.'],
          ['/offices', 'Office spaces', '1,500 to 4,000 sq ft, on floors 3 to 8.'],
          ['/corporate-offices', 'Corporate offices', '6,500 to 16,000 sq ft, on floors 9 to 16.'],
          ['/retail', 'Retail shops', 'Three floors of shops along the road.'],
          ['/price-and-floor-plans', 'Price and floor plans', 'Every size in one table, with plans.'],
          ['/location', 'Location', 'What is nearby, with distances.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
