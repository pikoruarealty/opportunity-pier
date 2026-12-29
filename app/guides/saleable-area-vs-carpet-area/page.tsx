import InfoPage, { LinkCards, Section } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Saleable Area vs Carpet Area',
  slug: 'guides/saleable-area-vs-carpet-area',
  description: 'Carpet, built-up and saleable area explained for office buyers in Ahmedabad, with a worked example for comparing two prices per sq ft on the same basis.',
}
export const metadata = pageMeta({ ...meta, title: 'Saleable Area vs Carpet Area for Offices in Ahmedabad' })

const areas = [
  ['Carpet area', 'The net usable floor inside the premises', 'Planning desks and rooms'],
  ['Built-up area', 'Carpet area plus the external walls', 'Comparing two buildings'],
  ['Saleable area', 'Built-up area plus a share of lobbies, corridors and lifts', 'Reading the price list'],
] as const

const faqs: Faqs = [
  ['Is saleable area the same as super built-up area?', 'In everyday use, yes. Both mean the built-up area plus a share of the common areas. Always ask how the share was calculated.'],
  ['Which area should I ask for?', 'Ask for all three in writing: carpet, built-up and saleable. Then compare offices on carpet or built-up area.'],
  ['How much of the saleable area is built-up at The Opportunity Pier?', 'Half. The saleable area is twice the built-up area.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Saleable Area, Built-up Area<br />and Carpet Area Explained</>}
      lead="Carpet area is the floor you can actually use. Built-up area adds the walls. Saleable area adds a share of lobbies, corridors and lifts, so it is always the largest number. Compare two offices only on the same kind of area."
      faqTitle="Area questions"
      faqs={faqs}
      closing="Want the areas of a specific unit at The Opportunity Pier?"
      closingLabel="Ask the Team"
    >
      <Section title="The three areas side by side">
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="The three areas">
          <table className="ip-table">
            <thead><tr><th scope="col">Area</th><th scope="col">What it includes</th><th scope="col">Use it for</th></tr></thead>
            <tbody>{areas.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <section className="ip-section ip-alt">
        <div className="wrap ip-prose">
          <h2 className="ip-h2">How to compare two prices</h2>
          <p>Divide the total price by the built-up or carpet area, not by the saleable area. An example with invented prices: office A costs ₹1 crore for 1,000 sq ft saleable, of which 500 sq ft is built-up. Office B costs ₹1.1 crore for 1,000 sq ft saleable, of which 600 sq ft is built-up.</p>
          <p>Per saleable sq ft, A looks cheaper: ₹10,000 against ₹11,000. Per built-up sq ft, B is cheaper: about ₹18,333 against ₹20,000.</p>
          <h2 className="ip-h2" style={{ marginTop: '48px' }}>At The Opportunity Pier</h2>
          <p>Sizes on this website are saleable area, and the saleable area is twice the built-up area. A unit of 1,500 sq ft saleable is therefore about 750 sq ft built-up. The carpet area is a little smaller again, because the external walls are left out.</p>
        </div>
      </section>
      <Section title="Read next">
        <LinkCards items={[
          ['/price-and-floor-plans', 'Sizes and floor plans', 'Every unit size at The Opportunity Pier.'],
          ['/guides/leasehold-vs-freehold-office', 'Leasehold or freehold', 'What to check before you buy an office on leased land.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
