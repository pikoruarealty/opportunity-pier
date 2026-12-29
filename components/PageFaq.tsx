import type { Faqs } from '@/lib/metadata'

/** Questions on an inner page. The same list goes into the page's FAQ structured data. */
export default function PageFaq({ title, faqs }: { title: string; faqs: Faqs }) {
  return (
    <section className="ip-section">
      <div className="wrap">
        <h2 className="ip-h2">{title}</h2>
        <div className="ip-faq">
          {faqs.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
