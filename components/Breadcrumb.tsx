import Link from 'next/link'

export default function Breadcrumb({ crumbs }: { crumbs: { label: string; href?: string }[] }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><Link href="/">Home</Link></li>
        {crumbs.map((c, i) => (
          <li key={i}>
            {c.href && i < crumbs.length - 1
              ? <Link href={c.href}>{c.label}</Link>
              : <span aria-current="page">{c.label}</span>
            }
          </li>
        ))}
      </ol>
    </nav>
  )
}
