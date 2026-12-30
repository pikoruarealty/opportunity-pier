import InfoPage, { Cards, LinkCards, Section } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Office Size for Your Team',
  slug: 'guides/office-size-for-your-team',
  description: 'How much office space 10, 20 or 50 people need, and how to convert it to saleable area. With tables for offices at The Opportunity Pier, Ahmedabad.',
}
export const metadata = pageMeta({ ...meta, title: 'How Much Office Space Do You Need? Sizes by Team' })

/* Saleable area = people × sq ft per person × 2, because saleable area here is twice the built-up area. */
const teams = [
  ['10 people', '2,000 sq ft', '3,000 sq ft'],
  ['20 people', '4,000 sq ft', '6,000 sq ft'],
  ['30 people', '6,000 sq ft', '9,000 sq ft'],
  ['40 people', '8,000 sq ft', '12,000 sq ft'],
  ['50 people', '10,000 sq ft', '15,000 sq ft'],
] as const

/* People = built-up area ÷ sq ft per person, rounded down. */
const offices = [
  ['1,500 sq ft', '750 sq ft', '7', '5'],
  ['4,000 sq ft', '2,000 sq ft', '20', '13'],
  ['6,500 sq ft', '3,250 sq ft', '32', '21'],
  ['16,000 sq ft', '8,000 sq ft', '80', '53'],
] as const

const changes = [
  ['Who is in on the same day', 'Plan for the busiest day, not for everyone on the payroll. Shared desks need less space.'],
  ['Cabins and meeting rooms', 'Closed rooms take more space per person than open desks. List the rooms before you choose a size.'],
  ['Pantry, storage and reception', 'These take space from the desks. At The Opportunity Pier, a common cafeteria and gym are on the 17th floor.'],
  ['The next few years', 'Moving is costly. Add the people you expect to hire, and ask which larger offices are available.'],
] as const

const faqs: Faqs = [
  ['How many people fit in a 1,500 sq ft office?', 'It depends on the kind of area. At The Opportunity Pier, 1,500 sq ft saleable is about 750 sq ft built-up. That is about 7 people at 100 sq ft each, or 5 people at 150 sq ft each.'],
  ['How much office space do 20 people need?', 'At 100 sq ft each, 20 people need 2,000 sq ft. At The Opportunity Pier that is 4,000 sq ft saleable area, because the saleable area is twice the built-up area.'],
  ['Is 100 sq ft per person a rule?', 'No. It is an example that makes the sum easy. Divide the built-up area of your present office by the number of people in it, and use that figure if the space works for you.'],
  ['Should I take one large office or two smaller ones?', 'One level is simpler for a team that works together. Two offices can suit separate teams. Corporate offices at The Opportunity Pier go up to 16,000 sq ft on one level.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>How Much Office Space<br />Does Your Team Need?</>}
      lead="Multiply the number of people by the floor space you want for each, then convert the result to the area the seller quotes. At The Opportunity Pier in Ahmedabad, 20 people at 100 sq ft each need 2,000 sq ft built-up, which is 4,000 sq ft saleable area."
      ctas={[{ href: '/contact', label: 'Ask Which Size Fits' }, { href: '/price-and-floor-plans', label: 'Sizes and Floor Plans' }]}
      faqTitle="Office size questions"
      faqs={faqs}
      closing="Tell us how many people you are planning for, and we will share what is available."
      closingLabel="Ask Which Size Fits"
    >
      <Section title="From team size to saleable area">
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="From team size to saleable area">
          <table className="ip-table">
            <thead><tr><th scope="col">Team</th><th scope="col">Saleable area at 100 sq ft per person</th><th scope="col">Saleable area at 150 sq ft per person</th></tr></thead>
            <tbody>{teams.map(([team, a, b]) => <tr key={team}><th scope="row">{team}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="ip-disclaimer">For The Opportunity Pier, where the saleable area is twice the built-up area. The space per person is built-up area. 100 and 150 sq ft are examples, not a standard.</p>
      </Section>
      <Section title="1,500, 4,000 or 6,500 sq ft: how many people?" alt>
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="How many people an office holds">
          <table className="ip-table">
            <thead><tr><th scope="col">Saleable area</th><th scope="col">Built-up area, about</th><th scope="col">People at 100 sq ft each</th><th scope="col">People at 150 sq ft each</th></tr></thead>
            <tbody>{offices.map(([size, built, a, b]) => <tr key={size}><th scope="row">{size}</th><td>{built}</td><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="What changes the number"><Cards items={changes} /></Section>
      <section className="ip-section ip-alt"><div className="wrap ip-prose">
        <h2 className="ip-h2">Choosing a size at The Opportunity Pier</h2>
        <p>Offices on floors 3 to 8 are 1,500 to 4,000 sq ft. Corporate offices on floors 9 to 16 are 6,500 to 16,000 sq ft. If your team falls between the two, ask the sales team which combinations are available.</p>
        <p>The carpet area is a little smaller than the built-up area, because the external walls are left out. Leave a margin, and ask for the carpet area of the unit before you plan the desks.</p>
        <p>In another building the saleable area may hold a different share of common space. Ask for the built-up area there, and compare on that.</p>
      </div></section>
      <Section title="Read next">
        <LinkCards items={[
          ['/offices', 'Offices', '1,500 to 4,000 sq ft on floors 3 to 8.'],
          ['/corporate-offices', 'Corporate offices', '6,500 to 16,000 sq ft on floors 9 to 16.'],
          ['/guides/saleable-area-vs-carpet-area', 'Saleable or carpet area', 'What each kind of area includes.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
