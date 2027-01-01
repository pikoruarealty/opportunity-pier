'use client'
import { useState } from 'react'
import EnquireAbout from '@/components/EnquireAbout'
import { places } from '@/lib/content'
import { distance } from '@/lib/measure'

type Group = keyof typeof places
const groups = Object.keys(places) as Group[]

export default function Location() {
  const [group, setGroup] = useState<Group>('Transport')
  const rows = places[group]
  const max = Math.max(...rows.map((r) => r[1]))
  return (
    <section id="location" className="location">
      <div className="wrap">
        <div className="location-head">
          <div><p className="eyebrow">Location</p><h2 data-lines>In the middle of the city, on the edge of the water.</h2></div>
          <p>The Pier sits in Ahmedabad’s central business district, with metro, rail and bus connections close by.</p>
        </div>
        <div className="filters" role="group" aria-label="Show distances to">
          {groups.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}
        </div>
        <ul className="distances" key={group}>
          {rows.map(([name, km], k) => (
            <li key={name}>
              <span className="place">{name}</span><span className="km">{distance(km)}</span>
              <span className="reach" aria-hidden="true"><i style={{ width: `${(km / max) * 100}%`, animationDelay: `${k * 45}ms` }} /></span>
            </li>
          ))}
        </ul>
        <p className="note">Line lengths are to scale within each group. Distances are approximate, as stated in the project documents. Further out: Gandhinagar 30 km, Nadiad 50 km, Vadodara 100 km.</p>
        <EnquireAbout />
      </div>
    </section>
  )
}
