import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ButtonLink, Field, Heading, Pill, useToast } from '../components/ui'
import { logActivity, toggle, useStored } from '../lib/store'
import { copyText, isEmail, whatsapp } from '../lib/util'

type Draft = { idea: string; line: string; problem: string; stage: string; tried: string; link: string; needs: string[] }
type Contact = { name: string; email: string; city: string }
type Errors = Partial<Record<keyof Draft | keyof Contact, string>>
const blank: Draft = { idea: '', line: '', problem: '', stage: '', tried: '', link: '', needs: [] }
const steps = ['The idea', 'Where it stands', 'What you need']
const stagesList = ['Just an idea', 'Prototype', 'First users', 'Earning']
const needsList = ['A co-founder', 'Honest feedback', 'People to test it', 'Funding introductions']
const isLink = (s: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s.trim())

export function Launchpad({ page }: { page?: boolean }) {
  const [stored, setD] = useStored<Draft>('pitch', blank)
  const d = { ...blank, ...stored }
  const [c, setC] = useState<Contact>({ name: '', email: '', city: '' })
  const [step, setStep] = useState(0) // 0–2 form, 3 review, 4 confirmation
  const [err, setErr] = useState<Errors>({})
  const head = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const toast = useToast()
  useEffect(() => {
    if (!moved.current) return
    head.current?.focus({ preventScroll: true })
    const top = head.current?.getBoundingClientRect().top ?? 100
    if (top < 60 || top > innerHeight * 0.7) head.current?.scrollIntoView({ block: 'center' })
  }, [step])
  const go = (n: number) => { moved.current = true; setErr({}); setStep(n) }

  const upd = (k: keyof Draft, v: string | string[]) => { setD((p) => ({ ...blank, ...p, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })) }
  const updC = (k: keyof Contact, v: string) => { setC((p) => ({ ...p, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })) }

  const check = (n: number): Errors => {
    const e: Errors = {}
    if (n === 0) {
      if (!d.idea.trim()) e.idea = 'give your idea a name. A working title is fine.'
      if (d.line.trim().length < 10) e.line = 'describe it in one line, at least a few words.'
      if (!d.problem.trim()) e.problem = 'add one line about who has this problem.'
    } else if (n === 1) {
      if (!d.stage) e.stage = 'choose the closest stage.'
      if (d.link.trim() && !isLink(d.link)) e.link = 'use a web address, such as myidea.in.'
    } else {
      if (!d.needs.length) e.needs = 'choose at least one.'
      if (!c.name.trim()) e.name = 'add your name.'
      if (!isEmail(c.email)) e.email = 'use a full address, such as name@mail.com.'
      if (!c.city.trim()) e.city = 'add your city.'
    }
    return e
  }
  const next = (ev: FormEvent) => {
    ev.preventDefault()
    const e = check(step)
    setErr(e)
    const bad = Object.keys(e)[0]
    if (bad) { form.current?.querySelector<HTMLElement>(`[name="${bad}"], [data-name="${bad}"] button`)?.focus(); return }
    go(step + 1)
  }

  const rows: [string, string, number][] = [
    ['Idea', d.idea, 0], ['In one line', d.line, 0], ['Who has the problem', d.problem, 0], ['Stage', d.stage, 1],
    ['Tried so far', d.tried || 'Nothing added', 1], ['Link', d.link || 'None', 1], ['Looking for', d.needs.join(', '), 2], ['From', `${c.name}, ${c.city} (${c.email})`, 2],
  ]
  const text = `Startup pitch for InteractUp\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`
  const restart = () => { setD(blank); setC({ name: '', email: '', city: '' }); go(0) }
  const hasDraft = JSON.stringify(d) !== JSON.stringify(blank)

  return (
    <section id="launchpad" className="section wrap" aria-labelledby="launchpad-h">
      <div className="grid12 items-start">
        <div className="c5 lg:sticky lg:top-24">
          <Heading page={page} id="launchpad-h" lead="A rough idea is enough. No deck needed.">Pitch it in three steps.</Heading>
          <h3 className="t-card mt-8">What it can lead to</h3>
          <ul className="mt-2 border-t border-line">
            {['A co-founder with the skills you lack', 'A first group of people to test it on', 'A slot at a weekend pitch showcase'].map((x) => <li key={x} className="border-b border-rule py-3">{x}</li>)}
          </ul>
          <p className="t-label mt-3 font-medium text-mute">Sending a pitch doesn't guarantee funding or a co-founder match.</p>
        </div>

        <div className="c7 card border-line p-6 sm:p-8">
          {step < 4 && (
            <ol className="grid grid-cols-3 gap-2" aria-label="Progress">
              {steps.map((s, i) => (
                <li key={s} aria-current={i === step ? 'step' : undefined}>
                  <span className={`block h-2 border border-line ${i < step ? 'bg-mark text-on-mark' : i === step ? 'bg-ink' : ''}`} />
                  {i < step
                    ? <button type="button" onClick={() => go(i)} className="t-label flex min-h-11 items-center gap-1 text-left text-link underline underline-offset-4"><Check size={16} aria-hidden="true" className="shrink-0" />{s}</button>
                    : <span className={`t-label flex min-h-11 items-center ${i === step ? '' : 'text-mute'}`}>{s}</span>}
                </li>
              ))}
            </ol>
          )}

          {step < 3 && (
            <form ref={form} noValidate onSubmit={next} className="mt-4">
              <h3 ref={head} tabIndex={-1} className="t-title">{steps[step]}</h3>
              <p className="t-label mt-2 text-mute">Step {step + 1} of 3</p>
              <div key={step} className="slip-in mt-6 grid gap-6">
                {step === 0 && (
                  <>
                    <Field label="Name of the idea" error={err.idea}>{(p) => <input {...p} name="idea" maxLength={60} value={d.idea} onChange={(e) => upd('idea', e.target.value)} />}</Field>
                    <Field label="What is it, in one line?" hint={`${140 - d.line.length} characters left`} error={err.line}>{(p) => <input {...p} name="line" maxLength={140} placeholder="Shared auto rides for students in the same hostel" value={d.line} onChange={(e) => upd('line', e.target.value)} />}</Field>
                    <Field label="Who has this problem?" error={err.problem}>{(p) => <textarea {...p} name="problem" rows={3} maxLength={400} value={d.problem} onChange={(e) => upd('problem', e.target.value)} />}</Field>
                  </>
                )}
                {step === 1 && (
                  <>
                    <fieldset data-name="stage" aria-describedby={err.stage ? 'stage-e' : undefined}>
                      <legend className="t-control">How far along is it?</legend>
                      <div className="mt-2 flex flex-wrap gap-2">{stagesList.map((s) => <Pill key={s} on={d.stage === s} onClick={() => upd('stage', s)}>{s}</Pill>)}</div>
                      {err.stage && <p id="stage-e" className="t-label mt-2 text-alert">Check this: {err.stage}</p>}
                    </fieldset>
                    <Field label="What have you tried so far?" optional>{(p) => <textarea {...p} name="tried" rows={3} maxLength={600} value={d.tried} onChange={(e) => upd('tried', e.target.value)} />}</Field>
                    <Field label="A link we can look at" optional error={err.link}>{(p) => <input {...p} name="link" inputMode="url" value={d.link} onChange={(e) => upd('link', e.target.value)} />}</Field>
                  </>
                )}
                {step === 2 && (
                  <>
                    <fieldset data-name="needs" aria-describedby={err.needs ? 'needs-e' : undefined}>
                      <legend className="t-control">What would help most? Choose any.</legend>
                      <div className="mt-2 flex flex-wrap gap-2">{needsList.map((s) => <Pill key={s} on={d.needs.includes(s)} onClick={() => upd('needs', toggle(d.needs, s))}>{s}</Pill>)}</div>
                      {err.needs && <p id="needs-e" className="t-label mt-2 text-alert">Check this: {err.needs}</p>}
                    </fieldset>
                    <Field label="Your name" error={err.name}>{(p) => <input {...p} name="name" autoComplete="name" value={c.name} onChange={(e) => updC('name', e.target.value)} />}</Field>
                    <Field label="Email" error={err.email}>{(p) => <input {...p} name="email" type="email" autoComplete="email" value={c.email} onChange={(e) => updC('email', e.target.value)} />}</Field>
                    <Field label="City" error={err.city}>{(p) => <input {...p} name="city" autoComplete="address-level2" value={c.city} onChange={(e) => updC('city', e.target.value)} />}</Field>
                  </>
                )}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button type="submit" className="btn btn-primary">{step === 2 ? 'Review pitch' : `Next: ${steps[step + 1].toLowerCase()}`}</button>
                {step > 0 && <button type="button" className="btn btn-secondary" onClick={() => go(step - 1)}>Back</button>}
                {hasDraft && <button type="button" className="btn btn-ghost ml-auto" onClick={() => { restart(); toast('Draft cleared') }}>Clear draft</button>}
              </div>
              <p className="t-label mt-3 text-mute">Your draft is kept on this device. Your name, email and city are not.</p>
            </form>
          )}

          {step === 3 && (
            <div className="slip-in mt-4" data-testid="review">
              <h3 ref={head} tabIndex={-1} className="t-title">Check your pitch</h3>
              <dl className="mt-6 border-t border-line">
                {rows.map(([k, v, s]) => (
                  <div key={k} className="grid gap-x-4 border-b border-rule py-3 sm:grid-cols-[160px_1fr_auto]">
                    <dt className="t-control text-mute">{k}</dt><dd className="min-w-0 break-words">{v}</dd>
                    <dd><button type="button" className="t-control link min-h-11 sm:min-h-0" onClick={() => go(s)}>Edit<span className="sr-only"> {k.toLowerCase()}</span></button></dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <ButtonLink to={whatsapp(text)} onClick={() => { logActivity(`You prepared a pitch: ${d.idea}`); go(4) }}>Send on WhatsApp</ButtonLink>
                <button type="button" className="btn btn-ghost" onClick={async () => toast((await copyText(text)) ? 'Pitch copied' : 'Copying is blocked in this browser')}><Copy size={20} aria-hidden="true" />Copy my pitch</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="slip-in" data-testid="confirmation">
              <span className="grid size-16 place-items-center rounded-full border-2 border-line bg-mark text-on-mark"><Check size={36} strokeWidth={3} aria-hidden="true" /></span>
              <h3 ref={head} tabIndex={-1} className="t-title mt-6">{d.idea} is ready to go.</h3>
              <p className="t-lead mt-4">Your pitch is filled in on WhatsApp. Press send there to finish. We'll only see it once you do.</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                <ButtonLink to={whatsapp(text)} variant="secondary">Open WhatsApp again</ButtonLink>
                <button type="button" className="btn btn-ghost" onClick={() => go(3)}>Back to my pitch</button>
                <button type="button" className="btn btn-ghost" onClick={restart}>Start another pitch</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
