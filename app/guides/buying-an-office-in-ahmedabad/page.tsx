import InfoPage, { Cards, LinkCards, Section } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Buying an Office in Ahmedabad',
  slug: 'guides/buying-an-office-in-ahmedabad',
  description: 'A checklist for buying an office in Ahmedabad: size, area, RERA registration, papers, full cost and the visit, with questions to ask every seller.',
}
export const metadata = pageMeta({ ...meta, title: 'Buying an Office in Ahmedabad: A Buyer’s Checklist' })

const steps = [
  ['1. Fix the size', 'Count the people who are in on your busiest day. Ask each seller for the built-up area too, so that you compare the same kind of area.'],
  ['2. Look the project up', 'Search for it on the Gujarat RERA website. Compare the name, the developer and the plans there with what you were told.'],
  ['3. Read the papers', 'Ask for the title or land lease, the sanctioned plans and the draft agreement for sale. Give them to a property lawyer.'],
  ['4. Add up the full cost', 'Ask what comes on top of the price: taxes, stamp duty and registration, maintenance and parking. Then add your own fit-out.'],
  ['5. Visit', 'Go at the hour when your team would arrive. Take the floor plan with you, and check which way the office faces.'],
] as const

/* The last column repeats facts that other pages and lib/content.ts already state. */
const answers = [
  ['Area', 'Which area is the price based on, and what is the built-up area?', 'Sizes are saleable area, which is twice the built-up area.'],
  ['Land', 'Is it freehold or leasehold? If leased, for how long?', 'Leasehold. The land is leased for 99 years from January 2027.'],
  ['Handover', 'What is finished, and what do I fit out myself?', 'Finished floors, finished toilets and painted walls. Air-conditioning, false ceiling, lights and fixtures are not included.'],
  ['Parking', 'How many spaces are there, and which can my office use?', '410 car parks and 250 two-wheeler spaces in the building. Ask the sales team about spaces for your unit.'],
  ['Power backup', 'Does it cover my office, or only the common areas?', 'The common areas.'],
  ['Metro', 'Which station is nearest, and how far is it?', 'The Old High Court interchange, about 1.1 km away.'],
  ['RERA', 'What is the registration number?', 'No number is published on this website at the moment. Ask the sales team for the current status.'],
  ['Price', 'What is the price today, and what comes on top?', 'The sales team shares the current price on enquiry.'],
] as const

const choice = [
  ['Your team', 'Its size has been steady for some years', 'It may soon grow or shrink a lot'],
  ['Your money', 'You can tie up capital in an office', 'You need the capital in the business'],
  ['Your fit-out', 'You want to build it your way and keep it', 'You want to spend less on a space you may leave'],
  ['If you move', 'You have time to find a buyer or a tenant', 'You want to leave at the end of a term'],
] as const

const faqs: Faqs = [
  ['How do I check whether an office project is registered with RERA in Gujarat?', 'Search for the project on the website of the Gujarat Real Estate Regulatory Authority, gujrera.gujarat.gov.in. Compare the name, the developer and the plans there with what the seller gave you.'],
  ['What is the RERA number of The Opportunity Pier?', 'No RERA number is published on this website at the moment. Ask the sales team for the current status, and look the project up on the Gujarat RERA website before you pay anything.'],
  ['How much can a developer ask for before the agreement for sale?', 'At most ten per cent of the cost. Under section 13 of the Real Estate (Regulation and Development) Act, 2016, a developer may not take more until a written agreement for sale is signed and registered.'],
  ['Is it better to buy or lease an office?', 'Buying suits a team of steady size that can tie up capital. Leasing suits a team that may soon grow, shrink or move. Compare both over the number of years you expect to stay.'],
  ['What should I take to a site visit?', 'The number of people you plan for, the size you have in mind, the floor plan, and your questions in writing. Ask for the answers in writing too.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Buying an Office in Ahmedabad:<br />A Buyer’s Checklist</>}
      lead="Before you buy an office in Ahmedabad, settle five things in this order: the size your team needs, the RERA registration, the papers, the full cost including your fit-out, and a visit at the hour when your team would arrive. Compare offices only on the same kind of area, and get every answer in writing."
      ctas={[{ href: '/contact', label: 'Schedule a Visit' }, { href: '/price-and-floor-plans', label: 'Sizes and Price' }]}
      faqTitle="Questions about buying an office"
      faqs={faqs}
      closing="Want these answers for an office at The Opportunity Pier? Tell us the size you need."
      closingLabel="Ask the Team"
    >
      <Section title="Five steps before you pay"><Cards items={steps} /></Section>
      <Section title="What to ask every seller, and our answers" alt>
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="Questions for every seller">
          <table className="ip-table">
            <thead><tr><th scope="col">Topic</th><th scope="col">Ask every seller</th><th scope="col">At The Opportunity Pier</th></tr></thead>
            <tbody>{answers.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <section className="ip-section"><div className="wrap ip-prose">
        <h2 className="ip-h2">Registration, papers and the first payment</h2>
        <p>The <a href="https://indiacode.gov.in/server/api/core/bitstreams/de5ac79e-cede-454c-8b3b-929e93dd43d0/content">Real Estate (Regulation and Development) Act, 2016</a> covers offices, shops and showrooms as well as homes. The developer of a registered project has to keep a public page with the details of the registration and the approvals. In Gujarat, look for it on the website of the <a href="https://gujrera.gujarat.gov.in/">Gujarat Real Estate Regulatory Authority</a>.</p>
        <p>Once an office is allotted or sold to you, section 19 of the Act entitles you to see the sanctioned plans and to know the stage-wise schedule of completion. Ask for both before you book.</p>
        <p>Under section 13, a developer may not take more than ten per cent of the cost as an advance before a written agreement for sale is signed and registered.</p>
        <p>This page is general information, not legal advice. Ask a property lawyer to read the papers before you decide. Last updated: 2 January 2027.</p>
      </div></section>
      <Section title="Buy or lease an office?" alt>
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="Buying and leasing an office">
          <table className="ip-table">
            <thead><tr><th scope="col">Think about</th><th scope="col">Buying may suit you if</th><th scope="col">Leasing may suit you if</th></tr></thead>
            <tbody>{choice.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Read next">
        <LinkCards items={[
          ['/offices', 'Offices on the riverfront', '1,500 to 4,000 sq ft on floors 3 to 8 of The Opportunity Pier.'],
          ['/guides/office-size-for-your-team', 'How much space do you need?', 'Team sizes from 10 to 50 people, converted to saleable area.'],
          ['/guides/saleable-area-vs-carpet-area', 'Saleable or carpet area', 'How to compare two prices per sq ft.'],
          ['/guides/leasehold-vs-freehold-office', 'Leasehold or freehold', 'What to check before you buy an office on leased land.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
