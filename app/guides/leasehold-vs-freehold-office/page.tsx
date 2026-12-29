import InfoPage, { Cards, LinkCards, Section } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Leasehold vs Freehold Office',
  slug: 'guides/leasehold-vs-freehold-office',
  description: 'What a 99-year land lease means when you buy an office in Ahmedabad: how it differs from freehold, and the questions to ask your lawyer and bank first.',
}
export const metadata = pageMeta({ ...meta, title: 'Leasehold vs Freehold Office: What Buyers Should Check' })

const rows = [
  ['Who owns the land?', 'The owners of the building', 'The body that granted the lease'],
  ['Is there an end date?', 'No', 'Yes, the end of the lease term'],
  ['Can you sell or rent out?', 'Yes', 'Usually, within the terms of the lease'],
  ['What should a lawyer read?', 'The title documents', 'The title documents and the land lease'],
] as const

const checks = [
  ['Years left', 'Ask for the start date and the length of the lease. Your buyer will ask you the same question one day.'],
  ['Renewal', 'Read what the lease says about the end of the term, and who decides.'],
  ['Transfer', 'Check if a sale needs a permission or a fee, and who pays it.'],
  ['Yearly charges', 'Ask if there is a ground rent, how it is shared between the units and how it can rise.'],
  ['Your bank', 'If you need a loan, ask the bank early if it lends on this property and for how long.'],
] as const

const faqs: Faqs = [
  ['Is The Opportunity Pier freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
  ['Can I rent out a leasehold office?', 'Usually yes, within the terms of the lease. Ask your lawyer to confirm it in the documents of the property.'],
  ['Can I get a loan for a leasehold office?', 'Many buyers do, but each bank decides for itself and looks at the years left on the lease. Ask before you book.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Leasehold or Freehold Office:<br />What Buyers Should Check</>}
      lead="With a freehold office, the ownership of the land has no end date. With a leasehold office, the land belongs to somebody else, often a public body, and is leased for a fixed term such as 99 years. You can use, rent out or sell the premises within the terms of that lease."
      faqTitle="Leasehold questions"
      faqs={faqs}
      closing="Have a question about the lease at The Opportunity Pier?"
      closingLabel="Ask the Team"
    >
      <Section title="Freehold and leasehold side by side">
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="Freehold and leasehold">
          <table className="ip-table">
            <thead><tr><th scope="col">Question</th><th scope="col">Freehold</th><th scope="col">Leasehold</th></tr></thead>
            <tbody>{rows.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Five things to check before you buy" alt><Cards items={checks} /></Section>
      <section className="ip-section"><div className="wrap ip-prose">
        <h2 className="ip-h2">The land at The Opportunity Pier</h2>
        <p>The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd. The land is leased for 99 years, starting in January 2027.</p>
        <p>This page is general information, not legal advice. Ask a property lawyer to read the lease and the sale documents before you decide.</p>
      </div></section>
      <Section title="Read next" alt>
        <LinkCards items={[
          ['/price-and-floor-plans', 'Sizes and floor plans', 'Every unit size at The Opportunity Pier.'],
          ['/guides/saleable-area-vs-carpet-area', 'Saleable or carpet area', 'How to compare two prices per sq ft.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
