import { useCallback, useEffect, useRef, useState } from 'react'

/*
 * When the enquiry popup is on screen, on every page except the privacy notice:
 *  1. It opens 22 seconds after arriving, with an X.
 *  2. Closed with the X, it returns 22 seconds later without one and stays until the enquiry is sent.
 *  3. A refresh or another page neither restarts the wait nor removes an open popup.
 *  4. After an enquiry from any form it stays away for 30 days.
 */
export const WAIT = 22_000
const REST = 30 * 864e5
const DONE = 'lp-done'       // localStorage: when the enquiry was sent (set in lib/useEnquiry.ts)
const CLOSED = 'lp-closed'   // localStorage: the X was used
const LOCKED = 'lp-locked'   // localStorage: the popup without an X has been shown
const DUE = 'lp-due'         // sessionStorage: when the popup opens in this visit

/* Private mode can refuse storage: then the values last until the page is left. */
const memory = new Map<string, string>()
const box = (key: string) => (key === DUE ? sessionStorage : localStorage)
const read = (key: string) => { try { return box(key).getItem(key) ?? memory.get(key) ?? null } catch { return memory.get(key) ?? null } }
const write = (key: string, value: string) => { memory.set(key, value); try { box(key).setItem(key, value) } catch { /* memory has it */ } }
const drop = (key: string) => { memory.delete(key); try { box(key).removeItem(key) } catch { /* memory has it */ } }

export function usePopup(path: string) {
  // The privacy notice must be readable before anyone gives their details.
  const allowed = path !== '/privacy'
  const [show, setShow] = useState(false)
  const [closable, setClosable] = useState(true)
  const timer = useRef(0)
  const ok = useRef(allowed)
  const typed = useRef(0)
  ok.current = allowed

  const open = useCallback(() => {
    const t = Number(read(DONE))
    if (!ok.current || (t > 0 && Date.now() - t < REST)) return
    // Someone typing in a form on the page is already doing what the popup asks for: look again a little later.
    if (Date.now() - typed.current < 60_000 || document.querySelector('.otp-step')) { timer.current = window.setTimeout(open, 10_000); return }
    const free = read(CLOSED) !== '1'
    if (!free) write(LOCKED, '1')
    setClosable(free)
    // An open menu or image viewer lies above everything else on the page.
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close())
    setShow(true)
  }, [])

  const plan = useCallback(() => {
    clearTimeout(timer.current)
    const t = Number(read(DONE))
    if (t > 0) {
      if (Date.now() - t < REST) return
      drop(DONE); drop(CLOSED); drop(LOCKED); drop(DUE)
    }
    if (read(LOCKED) === '1') return open()
    let due = Number(read(DUE))
    if (!due) { due = Date.now() + WAIT; write(DUE, String(due)) }
    timer.current = window.setTimeout(open, Math.max(0, due - Date.now()))
  }, [open])

  useEffect(() => {
    if (allowed) plan()
    else { clearTimeout(timer.current); setShow(false) }
    return () => clearTimeout(timer.current)
  }, [allowed, path, plan])

  useEffect(() => {
    const sent = () => { clearTimeout(timer.current); setShow(false) }
    const started = () => { typed.current = Date.now() }
    addEventListener('enquiry-sent', sent)
    addEventListener('enquiry-started', started)
    return () => { removeEventListener('enquiry-sent', sent); removeEventListener('enquiry-started', started) }
  }, [])

  return {
    show, closable,
    /** The X. The popup comes back once more, without it. */
    dismiss() { write(CLOSED, '1'); write(DUE, String(Date.now() + WAIT)); setShow(false); plan() },
    /** After the enquiry has been sent. */
    finish() { clearTimeout(timer.current); setShow(false) },
  }
}
