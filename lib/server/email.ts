import { Resolver } from 'node:dns/promises'

const code = (e: unknown) => (e as { code?: string })?.code ?? ''
const absent = (e: unknown) => code(e) === 'ENOTFOUND' || code(e) === 'ENODATA'

/**
 * False only when DNS says the domain cannot receive mail. A slow or failing DNS server
 * never blocks a visitor. This checks the domain, not whether the mailbox exists.
 */
export async function domainTakesMail(email: string) {
  const domain = email.slice(email.lastIndexOf('@') + 1)
  // Retries matter: one dropped packet would otherwise let a dead domain through.
  const dns = new Resolver({ timeout: 1000, tries: 3 })
  try {
    // A single empty exchange ("null MX") means the domain refuses all mail.
    return (await dns.resolveMx(domain)).some((r) => r.exchange && r.exchange !== '.')
  } catch (e) {
    if (!absent(e)) return true
  }
  // Without MX records, mail goes to the domain's own address.
  try { return (await dns.resolve4(domain)).length > 0 } catch (e) { return !absent(e) }
}

export const NO_MAIL = 'This email domain cannot receive mail. Check the address.'
