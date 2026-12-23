import { ArrowLeft, Bookmark, Check, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ButtonLink, Heading, Pill, Reveal, Swap, useToast } from '../components/ui'
import { feedKinds, match, posts, questions, type FeedKind, type Post } from '../data/content'
import { EMPTY, logActivity, toggle, useStored } from '../lib/store'

type Filter = 'All' | FeedKind | 'Saved'

export function Community({ page }: { page?: boolean }) {
  const [filter, setFilter] = useState<Filter>('All')
  const [saved, setSaved] = useStored<string[]>('saved', EMPTY)
  const [rsvp, setRsvp] = useStored<string[]>('rsvp', EMPTY)
  const [more, setMore] = useState(false)
  const toast = useToast()
  const all = posts.filter((p) => filter === 'All' || (filter === 'Saved' ? saved.includes(p.id) : p.kind === filter))
  const shown = page || more ? all : all.slice(0, 4)

  const save = (p: Post) => {
    const adding = !saved.includes(p.id)
    setSaved((s) => toggle(s, p.id))
    toast(adding ? `Saved: ${p.title}` : `Removed: ${p.title}`)
  }
  const going = (p: Post) => {
    const adding = !rsvp.includes(p.id)
    setRsvp((s) => toggle(s, p.id))
    if (adding) { logActivity(`You're going: ${p.title}`); toast(`Kept on this device. Confirm on ${p.via} too.`) }
  }

  return (
    <section id="community" className="section wrap" aria-labelledby="community-h">
      <Reveal>
        <Heading page={page} id="community-h" lead="Regular groups and open competitions. Save the ones you like, or say you're going.">Latest from the community</Heading>
        <div className="grid12 mt-8 items-start lg:mt-12">
          <div className="c5 lg:order-2 lg:sticky lg:top-20"><Matcher /></div>
          <div className="c7">
            <div role="group" aria-label="Filter posts" className="flex flex-wrap gap-2">
              {(['All', ...feedKinds, 'Saved'] as Filter[]).map((f) => (
                <Pill key={f} on={filter === f} onClick={() => { setFilter(f); setMore(false) }} count={f === 'Saved' ? saved.length : undefined}>{f}</Pill>
              ))}
            </div>
            <p className="sr-only" aria-live="polite">{all.length} posts</p>
            {all.length === 0 ? (
              <div className="mt-6 border-y border-line py-8">
                <p className="t-card">Nothing saved yet</p>
                <p className="mt-2">Tap Save on a post to keep it here.</p>
                <button type="button" className="btn btn-ghost mt-2" onClick={() => setFilter('All')}>Show all posts</button>
              </div>
            ) : (
              <ul className="feed mt-6">
                {shown.map((p) => {
                  const isGoing = rsvp.includes(p.id)
                  const isSaved = saved.includes(p.id)
                  return (
                    <li key={p.id} >
                      <article>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="t-label text-mute">{p.kind}{p.price && <span className="tag ml-2 text-ink">{p.price}</span>}</p>
                            <h3 className="t-card mt-1">{p.title}</h3>
                          </div>
                          <button type="button" onClick={() => save(p)} aria-pressed={isSaved} aria-label={`Save ${p.title}`} className="t-control flex min-h-11 shrink-0 items-center gap-2 rounded-card px-2 hover:text-link">
                            <Bookmark size={20} aria-hidden="true" fill={isSaved ? 'var(--color-mark)' : 'none'} /><Swap show={isSaved ? 1 : 0} options={['Save', 'Saved']} />
                          </button>
                        </div>
                        <p className="mt-2">{p.body}</p>
                        <p className="t-label mt-3 flex max-w-none flex-wrap gap-x-6 gap-y-1"><span>{p.when}</span><span>{p.size}</span></p>
                        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                          <button type="button" className="btn btn-secondary !min-h-11" aria-pressed={isGoing} onClick={() => going(p)}>
                            <Check size={20} aria-hidden="true" className={isGoing ? '' : 'hidden'} /><Plus size={20} aria-hidden="true" className={isGoing ? 'hidden' : ''} /><Swap show={isGoing ? 1 : 0} options={["I'm going", "You're going"]} />
                          </button>
                          <ButtonLink to={p.href} variant="ghost"><Swap show={isGoing ? 1 : 0} options={[`Details on ${p.via}`, `Confirm on ${p.via}`]} /></ButtonLink>
                        </div>
                      </article>
                    </li>
                  )
                })}
              </ul>
            )}
            {shown.length < all.length && <button type="button" className="btn btn-secondary mt-6" onClick={() => setMore(true)}>Show {all.length - shown.length} more</button>}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/** Every result the quiz can give, used to reserve room so the page never jumps. */
const results = [...new Map(questions[0].options.flatMap((a) => questions[1].options.flatMap((b) => questions[2].options.map((c) => {
  const r = match([a.id, b.id, c.id])
  return [r.main.name + r.next.name + r.why + r.step, r] as const
})))).values()]
const optionClass = 't-control flex min-h-12 w-full items-center justify-between gap-3 rounded-card border border-field px-4 py-2 text-left text-ink hover:border-ink hover:bg-canvas aria-pressed:border-2 aria-pressed:border-ink'

function ResultText({ res, title }: { res: ReturnType<typeof match>; title: ReactNode }) {
  return (
    <>
      {title}
      <p className="mt-3">{res.main.what}</p>
      <p className="mt-3 text-mute">{res.why} {res.step}</p>
      {res.wellness && <p className="mt-3">This is peer support, not medical care. If you're struggling, <a className="link" href="https://telemanas.mohfw.gov.in" target="_blank" rel="noreferrer">Tele-MANAS</a> is the government's free mental health service.</p>}
    </>
  )
}
function AlsoFits({ res }: { res: ReturnType<typeof match> }) {
  return (
    <div className="mt-5 border-t border-rule pt-4">
      <p className="t-label text-mute">Also a good fit</p>
      <p className="t-control mt-1 text-ink">{res.next.name}</p>
      <p className="mt-1 max-sm:hidden">{res.next.what}</p>
    </div>
  )
}

function Matcher() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const focus = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  useEffect(() => { if (moved.current) focus.current?.focus({ preventScroll: true }) }, [step])
  const go = (n: number) => { moved.current = true; setStep(n) }
  const answer = (id: string) => {
    const next = [...answers]
    next[step] = id
    setAnswers(next)
    go(step + 1)
    if (step === 2) logActivity(`You matched with ${match(next).main.name}`)
  }
  const done = step === 3
  const res = done ? match(answers) : null
  const q = questions[Math.min(step, 2)]

  return (
    <section id="matcher" aria-labelledby="matcher-h" className="card border-line p-6 sm:p-8">
      <h3 id="matcher-h" className="t-card"><Swap show={done ? 1 : 0} options={['Three questions. One place to start.', 'Your match']} /></h3>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid flex-1 grid-cols-3 gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className={`h-2 border border-field ${i < step ? 'bg-mark' : ''}`} />)}
        </span>
        <span className="t-label w-12 text-right">{done ? 'Done' : `${step + 1} of 3`}</span>
      </div>
      <div className="swap">
        {results.map((r, i) => (
          <div key={i} data-off="" aria-hidden="true">
            <ResultText res={r} title={<p className="t-title mt-5">{r.main.name}</p>} />
            <span className="btn mt-5">{r.main.cta}</span><AlsoFits res={r} /><span className="btn btn-ghost mt-2">Back</span>
          </div>
        ))}
        {!done ? (
          <div key={step} className="slip-in flex flex-col" data-testid="question">
            <h4 ref={focus} tabIndex={-1} className="mt-5 text-[1.25rem] leading-snug [font-weight:var(--card-weight)]">{q.title}</h4>
            <ul className="mt-3 grid flex-1 auto-rows-fr gap-2">
              {q.options.map((o) => (
                <li key={o.id}>
                  <button type="button" aria-pressed={answers[step] === o.id} onClick={() => answer(o.id)} className={`${optionClass} h-full text-[1.125rem]`}>
                    {o.label}{answers[step] === o.id && <Check size={20} aria-hidden="true" className="shrink-0" />}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={`btn btn-ghost mt-2 self-start ${step ? '' : 'invisible'}`} onClick={() => go(step - 1)}><ArrowLeft size={20} aria-hidden="true" />Back</button>
          </div>
        ) : res && (
          <div className="slip-in flex flex-col" data-testid="match">
            <ResultText res={res} title={<h4 ref={focus} tabIndex={-1} className="t-title mt-5">{res.main.name}</h4>} />
            <ButtonLink to={res.main.href} className="mt-5 self-start">{res.main.cta}</ButtonLink>
            <AlsoFits res={res} />
            <div className="mt-auto flex gap-6 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => go(2)}>Back</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setAnswers([]); go(0) }}>Start again</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
