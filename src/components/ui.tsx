import { ArrowUpRight, Check, X } from 'lucide-react'
import {
  createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'

/* ---------- Links ---------- */

type Variant = 'primary' | 'secondary' | 'ghost'
/** Internal paths use the router. External ones open a new tab and say so. */
export function ButtonLink({ to, variant = 'primary', children, className = '', onClick }: {
  to: string; variant?: Variant; children: ReactNode; className?: string; onClick?: () => void
}) {
  const cls = `btn btn-${variant} ${className}`
  if (to.startsWith('/')) return <Link to={to} className={cls} onClick={onClick}>{children}</Link>
  return (
    <a href={to} target="_blank" rel="noreferrer" className={cls} onClick={onClick}>
      {children}
      <ArrowUpRight size={20} aria-hidden="true" className="shrink-0" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

/* ---------- Pills ---------- */

export function Pill({ on, onClick, children, count }: { on: boolean; onClick: () => void; children: ReactNode; count?: number }) {
  return (
    <button type="button" className="pill" aria-pressed={on} onClick={onClick}>
      {on && <Check size={15} strokeWidth={3} aria-hidden="true" className="tick" />}
      {children}
      {count !== undefined && <span className="tabular-nums opacity-75">{count}</span>}
    </button>
  )
}

/* ---------- Swap: shows one option, but always takes the room of the largest ---------- */

export function Swap({ show, options, className = '', as: Tag = 'span' }: { show: number; options: ReactNode[]; className?: string; as?: 'span' | 'div' }) {
  return (
    <Tag className={`swap ${className}`}>
      {options.map((o, i) => <Tag key={i} data-off={i === show ? undefined : ''} aria-hidden={i === show ? undefined : true}>{o}</Tag>)}
    </Tag>
  )
}

/* ---------- Section heading ---------- */

export function Heading({ page, id, children, lead, className = '' }: {
  page?: boolean; id?: string; children: ReactNode; lead?: ReactNode; className?: string
}) {
  const Tag = page ? 'h1' : 'h2'
  return (
    <div className={`sec-head ${className}`}><div className="sec-in">
      <Tag id={id} className="t-title">{children}</Tag>
      {lead && <p className="t-lead text-mute">{lead}</p>}
    </div></div>
  )
}

/* ---------- Modal, built on the native dialog element ---------- */

export function Modal({ open, onClose, label, children, side = false, wide = false, closeLabel = 'Close' }: {
  open: boolean; onClose: () => void; label: string; children: ReactNode; side?: boolean; wide?: boolean; closeLabel?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open) {
      d.classList.remove('closing')
      if (!d.open) {
        const el = document.documentElement
        el.style.setProperty('--scrollbar', `${innerWidth - el.clientWidth}px`)
        d.showModal()
      }
      return
    }
    if (!d.open) return
    d.classList.add('closing')
    const t = setTimeout(() => {
      d.close()
      d.classList.remove('closing')
      setShown(false)
    }, 160)
    return () => clearTimeout(t)
  }, [open, shown])

  // Leaving the page while a dialog is open must not leave the page locked.
  useEffect(() => {
    const d = ref.current
    return () => d?.close()
  }, [])

  // The native dialog lets Tab wander out to the browser's own controls. Keep it inside.
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex="0"]')].filter((x) => !x.hasAttribute('disabled') && x.checkVisibility({ visibilityProperty: true }))
    const [first, end] = [items[0], items[items.length - 1]]
    const now = document.activeElement
    if (e.shiftKey ? now === first || !items.includes(now as HTMLElement) : now === end) { e.preventDefault(); (e.shiftKey ? end : first)?.focus() }
  }

  if (!shown) return null
  const shape = side
    ? 'ml-auto h-dvh w-full sm:max-w-[560px] sm:rounded-l-modal'
    : `m-auto max-sm:mb-0 w-full ${wide ? 'max-w-[1040px]' : 'max-w-[640px]'} max-h-[92dvh] rounded-t-modal sm:rounded-modal sm:w-[calc(100%-64px)]`
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`dlg fixed inset-0 overflow-y-auto overscroll-contain surface shadow-float ${shape}`}
      onKeyDown={onKeyDown}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="relative min-h-full p-5 sm:p-8">
        <button type="button" onClick={onClose} aria-label={closeLabel} className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-card bg-card hover:bg-canvas">
          <X size={24} aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  )
}

/* ---------- Toast ---------- */

const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; n: number } | null>(null)
  const show = useCallback((text: string) => setMsg((m) => ({ text, n: (m?.n ?? 0) + 1 })), [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 3200)
    return () => clearTimeout(t)
  }, [msg])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-5 bottom-20 z-50 flex justify-center">
        {msg && (
          <p key={msg.n} className="dlg-toast t-control flex items-center gap-2 rounded-card bg-solid px-4 py-3 text-on-solid shadow-float">
            <Check size={20} aria-hidden="true" className="shrink-0 text-solid-accent" />
            {msg.text}
          </p>
        )}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------- Form field ---------- */

export function Field({ label, hint, error, optional, children }: {
  label: string; hint?: string; error?: string; optional?: boolean
  children: (p: { id: string; 'aria-describedby': string | undefined; 'aria-invalid': boolean; className: string }) => ReactNode
}) {
  const id = useId()
  const desc = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="t-control block">
        {label} {optional && <span className="font-medium text-mute">(optional)</span>}
      </label>
      {hint && <p id={`${id}-h`} className="t-label mt-1 font-medium text-mute">{hint}</p>}
      <div className="mt-2">{children({ id, 'aria-describedby': desc, 'aria-invalid': !!error, className: 'field' })}</div>
      {error && <p id={`${id}-e`} className="t-label mt-1 text-alert">Check this: {error}</p>}
    </div>
  )
}

/* ---------- One-time reveal for sections below the first screen ---------- */

export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || el.getBoundingClientRect().top < innerHeight || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.classList.add('reveal-wait')
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return
      el.classList.add('reveal-go')
      el.classList.remove('reveal-wait')
      io.disconnect()
    }, { rootMargin: '0px 0px -40px 0px' })
    io.observe(el)
    return () => { io.disconnect(); el.classList.remove('reveal-wait') }
  }, [])
  return <div ref={ref}>{children}</div>
}

/* ---------- Initials ---------- */

export function Initials({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`grid place-items-center border border-line bg-card text-ink font-head font-extrabold ${className}`}>
      {name.slice(0, 2)}
    </span>
  )
}
export function AvatarStack({ names }: { names: string[] }) {
  return (
    <span className="flex" aria-hidden="true">
      {names.map((n, i) => (
        <Initials key={n} name={n} className={`size-11 rounded-full text-[1rem] outline-2 outline-canvas ${i ? '-ml-2' : ''}`} />
      ))}
    </span>
  )
}
