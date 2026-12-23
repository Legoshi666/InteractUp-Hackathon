import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ButtonLink, Heading, useToast } from '../components/ui'
import { audits } from '../data/content'
import { useTheme } from '../themes/themes'
import { copyText, whatsapp } from '../lib/util'

export function Brands({ page }: { page?: boolean }) {
  const [i, setI] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const a = audits[i]
  const onKey = (e: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    const next = move ? (i + move + audits.length) % audits.length : e.key === 'Home' ? 0 : e.key === 'End' ? audits.length - 1 : null
    if (next === null) return
    e.preventDefault()
    setI(next)
    tabs.current[next]?.focus()
  }
  return (
    <section id="brands" className="section wrap" aria-labelledby="brands-h">
      <Heading page={page} id="brands-h" lead="Student teams across India visit, count and report back.">Find out what's really happening in your stores.</Heading>

      <div className="grid12 mt-8 items-start lg:mt-12">
        <div role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKey} className="c4 grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-0 lg:border-t lg:border-line">
          {audits.map((x, n) => (
            <button key={x.id} ref={(el) => { tabs.current[n] = el }} type="button" role="tab" id={`aud-${x.id}`} aria-selected={n === i} aria-controls="aud-panel" tabIndex={n === i ? 0 : -1} onClick={() => setI(n)}
              className={`t-card flex min-h-14 items-center justify-between gap-2 px-4 py-3 text-left max-lg:rounded-card max-lg:border lg:border-b lg:border-line ${n === i ? 'border-line bg-solid text-on-solid' : 'border-field hover:text-link'}`}>
              {x.name}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="aud-panel" aria-labelledby={`aud-${a.id}`} tabIndex={0} className="c8">
          <div key={a.id} className="slip-in grid gap-6 sm:grid-cols-2 sm:gap-8">
            <div>
              <h3 className="t-title text-[clamp(1.75rem,1.5rem+1.2vw,2.5rem)]">{a.question}</h3>
              <p className="mt-4">{a.text}</p>
              <p className="t-control mt-6">You receive</p>
              <p className="mt-1">{a.output}.</p>
            </div>
            <div className="card self-start border-line p-5">
              <p className="t-card border-b-2 border-line pb-2">Example checklist</p>
              <ul>
                {a.checks.map((c, n) => (
                  <li key={c} className="t-control flex gap-3 border-b border-rule py-3 font-medium last:border-0">
                    <span className="grid size-6 shrink-0 place-items-center border-2 border-line">{n < 3 && <Check size={18} strokeWidth={3} aria-hidden="true" />}</span>{c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-8 border-y-2 border-line py-8 lg:flex-row lg:items-center lg:justify-between">
        <dl className="grid flex-1 grid-cols-3 gap-4">
          {[['45+', 'campuses'], ['6,000+', 'members'], ['120+', 'showcases run']].map(([v, k]) => (
            <div key={k} className="flex flex-col-reverse justify-end"><dt className="t-control text-mute">{k}</dt><dd className="t-num [font-size:var(--num-sm)]">{v}</dd></div>
          ))}
        </dl>
        <div className="shrink-0">
          <ButtonLink to={whatsapp(`Hello InteractUp, we'd like to discuss a ${a.name.toLowerCase()}. Our company is `)}>Plan a live project</ButtonLink>
          <p className="t-label mt-2 text-mute">Opens WhatsApp with "{a.name}" filled in.</p>
        </div>
      </div>
      {page && (
        <div className="grid12 mt-12">
          <h2 className="t-title c5">Where teams have worked</h2>
          <div className="c7"><p className="t-lead">Delhi NCR, Mumbai, Bengaluru, Pune, Kolkata and smaller cities.</p><p className="mt-3">Mystery, stock and fixed asset audits are past InteractUp projects. Research, campus launches and case competitions are arranged with each company.</p></div>
        </div>
      )}
      <BrandKit />
    </section>
  )
}

/** Dark text on light colours, white on dark ones, by measured contrast. */
const inkOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#09090b' : '#ffffff'
}

function BrandKit() {
  const theme = useTheme()
  const toast = useToast()
  const [copied, setCopied] = useState('')
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(''), 2000)
    return () => clearTimeout(t)
  }, [copied])
  const copy = async (hex: string, name: string) => {
    if (await copyText(hex)) { setCopied(hex); toast(`Copied ${name}, ${hex}`) } else toast(`Copying is blocked. The code is ${hex}`)
  }
  return (
    <div id="brand-kit" className="mt-16">
      <h3 className="t-title">Brand kit</h3>
      <p className="mt-3">Writing about us or running an event together? Click a colour to copy its code.</p>
      <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-6 lg:grid-cols-5 lg:gap-0">
        {theme.swatches.map((c, n) => (
          <li key={c.hex} className={`${n === 0 ? 'max-sm:col-span-2' : ''} ${n < 2 ? 'sm:max-lg:col-span-3' : 'sm:max-lg:col-span-2'}`}>
            <button type="button" onClick={() => copy(c.hex, c.name)} aria-label={`Copy ${c.name}, ${c.hex}`} style={{ background: c.hex, color: inkOn(c.hex) }}
              className={`flex h-48 w-full flex-col justify-between border border-line p-4 text-left lg:h-64 ${n ? 'lg:border-l-0' : ''}`}>
              <span><span className="t-card block">{c.name}</span><span className="t-label mt-1 block">{c.use}</span></span>
              <span className="t-control flex items-center gap-2">{copied === c.hex ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}{copied === c.hex ? 'Copied' : c.hex}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="t-label mt-3 font-medium text-mute">Headlines are set in {theme.head} and text in {theme.body}, both free on Google Fonts. For logo files, <a className="link" target="_blank" rel="noreferrer" href={whatsapp('Hello InteractUp, could you send me your logo files? They are for ')}>ask the team</a>.</p>
    </div>
  )
}
