const FACTS = [
  'Grade A Commercial',
  'Sabarmati Riverfront',
  '11.75 Lakh sq ft',
  '130 m (427 ft) Façade',
  '17 Floors',
  '4 Basements',
  'Offices',
  'High-Street Retail',
  'Terrace Dining',
  'Ahmedabad',
  'Gujarat',
]

function Track() {
  return (
    <div className="mq-track" aria-hidden="true">
      {FACTS.map((f, i) => (
        <span key={i} className="mq-item">
          <span className="mq-sep">◆</span>
          {f}
        </span>
      ))}
    </div>
  )
}

export default function Marquee() {
  return (
    <div className="mq-wrap" aria-hidden="true">
      <div className="mq-inner">
        <Track />
        <Track />
      </div>
    </div>
  )
}
