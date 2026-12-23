import { Copy } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ButtonLink, Field, Heading, Modal, useToast } from '../components/ui'
import { arenas, days, included, RATE, stages } from '../data/content'
import { copyText, inr, isEmail, whatsapp } from '../lib/util'

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))

export function Immersion({ page }: { page?: boolean }) {
  const [students, setStudents] = useState(20)
  const [length, setLength] = useState(2)
  const [form, setForm] = useState(false)
  const toast = useToast()
  const each = RATE * length
  const total = each * students
  const summary = `InteractUp New Delhi Immersion, starting estimate: ${students} students for ${length} days at ${inr(RATE)} per student per day. ${inr(each)} per student, ${inr(total)} in total. The final quote depends on accommodation, workshops and visits.`

  return (
    <section id="immersion" className="section wrap" aria-labelledby="immersion-h">
      <Heading page={page} id="immersion-h" lead="Two to seven days of market challenges, workshops and guided debriefs. From ₹3,000 per student per day.">Take your cohort out of the classroom and into Delhi.</Heading>

      <div className="grid12 block-gap">
        <ol className="c12 grid border-t-2 border-line sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((s, i) => (
            <li key={s.name} className={`border-b border-rule py-4 pr-4 ${i % 2 ? 'sm:border-l sm:pl-6' : ''} ${i ? 'lg:border-l lg:pl-6' : ''}`}>
              <h3 className="t-card">{s.name}</h3><p className="mt-1">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div id="estimator" className="grid12 mt-12 items-start">
        <div className="c5 card border-line p-6 sm:p-8">
          <h3 className="t-card">Estimate your cohort</h3>
          <Slider label="Students" value={students} min={20} max={150} step={5} onChange={setStudents} />
          <Slider label="Days" value={length} min={2} max={7} step={1} onChange={setLength} />
          <div className="mt-6 border-t-2 border-line pt-4">
            <p className="t-control">Starting total for the cohort</p>
            <p className="t-num mt-1" data-testid="total">{inr(total)}</p>
            <table className="t-control mt-4 w-full">
              <caption className="sr-only">Per-student breakdown</caption>
              <tbody>
                {[['Per student, whole programme', inr(each), 'each'], ['Per student, per day', inr(RATE), 'rate'], ['Whole cohort, per day', inr(RATE * students), 'daily']].map(([k, v, id]) => (
                  <tr key={id} className="border-t border-rule"><th scope="row" className="py-2 pr-4 text-left font-medium text-mute">{k}</th><td className="py-2 text-right tabular-nums" data-testid={id}>{v}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="sr-only" aria-live="polite">{inr(total)} for {students} students over {length} days</p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="button" className="btn btn-primary" onClick={() => setForm(true)}>Request a proposal</button>
            <button type="button" className="btn btn-ghost" onClick={async () => toast((await copyText(summary)) ? 'Estimate copied' : 'Copying is blocked in this browser')}><Copy size={20} aria-hidden="true" />Copy this estimate</button>
          </div>
          <p className="t-label mt-3 font-medium text-mute">A starting estimate. The final quote depends on accommodation, workshops and visits. For fewer than 20 or more than 150 students, <a className="link" target="_blank" rel="noreferrer" href={whatsapp('Hello InteractUp, I have a question about cohort size for the Delhi Immersion.')}>message us</a>.</p>
        </div>

        <div className="c7">
          <h3 className="t-card">Your {length} days in Delhi</h3>
          <ol className="mt-4 border-t border-line">
            {days.map((d, i) => {
              const on = i < length
              return (
                <li key={i} className={`day-row grid grid-cols-[84px_1fr] gap-4 border-b py-4 ${on ? 'border-line' : 'border-dashed border-field text-mute'}`}>
                  <div><span className={`t-control grid h-8 place-items-center border ${on ? 'border-solid bg-solid text-on-solid' : 'border-dashed border-field'}`}>Day {i + 1}</span>
                    <span className={`t-label mt-1 block font-medium ${on ? 'invisible' : ''}`}>Not included</span></div>
                  <div>
                    <p className="t-control text-[1.1875rem]">{d.title}</p>
                    <ul className="mt-1">{d.items.map((x) => <li key={x} className="leading-normal">{x}</li>)}</ul>
                  </div>
                </li>
              )
            })}
          </ol>
          <p className="t-label mt-3 font-medium text-mute">A typical plan. Days 3 to 7 are examples, arranged with your department.</p>
        </div>
      </div>

      <div className="grid12 mt-12 lg:mt-16">
        <div className="c5"><h3 className="t-card">What the price covers</h3><p className="mt-2">{included.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(', ')}.</p></div>
        <div className="c4"><h3 className="t-card">InteractUp Credits</h3><p className="mt-2">A pretend currency teams earn as they go. It decides resources and the final awards, and has no cash value.</p></div>
        <div className="c3"><h3 className="t-card">Real Delhi Market Challenge</h3><p className="mt-2">Teams get seed money and try to grow it in a live market.</p></div>
      </div>

      {page ? (
        <div className="grid12 mt-16 lg:mt-24">
          <div className="c4"><h2 className="t-title">Ten strategy games</h2><p className="mt-4">Choose with us before the cohort arrives. We match them to management, engineering, law or liberal arts.</p></div>
          <dl className="c8 grid gap-x-6 border-t border-line sm:grid-cols-2">
            {arenas.map(([a, b]) => <div key={a} className="border-b border-rule py-4"><dt className="t-card">{a}</dt><dd className="mt-1">{b}</dd></div>)}
          </dl>
        </div>
      ) : <ButtonLink to="/immersion" variant="ghost" className="mt-6">See the ten strategy games</ButtonLink>}

      <Modal open={form} onClose={() => setForm(false)} label="Request a proposal">
        <Proposal students={students} length={length} total={total} />
      </Modal>
    </section>
  )
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const id = `est-${label.toLowerCase()}`
  const commit = () => {
    if (draft !== null && draft.trim() !== '' && Number.isFinite(Number(draft))) onChange(clamp(Math.round(Number(draft)), min, max))
    setDraft(null)
  }
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="t-control">{label}</label>
        <input type="number" inputMode="numeric" aria-label={`${label}, type a number`} min={min} max={max} value={draft ?? value}
          onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (Number.isInteger(n) && n >= min && n <= max) onChange(n) }}
          onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit() }} className="field !w-24 text-right tabular-nums" />
      </div>
      <input id={id} type="range" className="range mt-1" min={min} max={max} step={step} value={value} onChange={(e) => { setDraft(null); onChange(Number(e.target.value)) }}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} />
      <p className="t-label flex max-w-none justify-between text-mute" aria-hidden="true"><span>{min}</span><span>{max}</span></p>
    </div>
  )
}

function Proposal({ students, length, total }: { students: number; length: number; total: number }) {
  const [v, setV] = useState({ college: '', name: '', email: '', month: '' })
  const [err, setErr] = useState<Partial<typeof v>>({})
  const [link, setLink] = useState('')
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); setErr({ ...err, [k]: undefined }) }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const bad: Partial<typeof v> = {}
    if (!v.college.trim()) bad.college = 'add your college or university.'
    if (!v.name.trim()) bad.name = 'add your name.'
    if (!isEmail(v.email)) bad.email = 'use a full address, such as name@college.edu.'
    setErr(bad)
    const firstBad = Object.keys(bad)[0]
    if (firstBad) { (e.currentTarget.elements.namedItem(firstBad) as HTMLElement | null)?.focus(); return }
    setLink(whatsapp(`Hello InteractUp, please send a proposal for the New Delhi Immersion.\nCollege: ${v.college}\nContact: ${v.name}, ${v.email}\nCohort: ${students} students, ${length} days\nStarting estimate: ${inr(total)}${v.month ? `\nPreferred month: ${v.month}` : ''}`))
  }
  if (link)
    return (
      <div className="slip-in">
        <h2 className="t-title pr-10">Your request is ready.</h2>
        <p className="t-lead mt-4">Open WhatsApp and press send there. We'll have it once you do.</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2"><ButtonLink to={link}>Open WhatsApp</ButtonLink><button type="button" className="btn btn-ghost" onClick={() => setLink('')}>Edit details</button></div>
      </div>
    )
  return (
    <form noValidate onSubmit={submit}>
      <h2 className="t-title pr-10">Request a proposal</h2>
      <p className="mt-3">{students} students for {length} days, from {inr(total)}.</p>
      <div className="mt-6 grid gap-5">
        <Field label="College or university" error={err.college}>{(p) => <input {...p} name="college" autoComplete="organization" value={v.college} onChange={set('college')} />}</Field>
        <Field label="Your name" error={err.name}>{(p) => <input {...p} name="name" autoComplete="name" value={v.name} onChange={set('name')} />}</Field>
        <Field label="Work email" error={err.email}>{(p) => <input {...p} name="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} />}</Field>
        <Field label="Preferred month" optional>{(p) => (
          <select {...p} name="month" value={v.month} onChange={set('month')}>
            <option value="">Not sure yet</option>
            {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => <option key={m}>{m}</option>)}
          </select>
        )}</Field>
      </div>
      <button type="submit" className="btn btn-primary mt-8">Prepare my request</button>
    </form>
  )
}
