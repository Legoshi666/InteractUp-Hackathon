import { Check, Pause, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { ButtonLink, Heading } from '../components/ui'
import { challenges, levels } from '../data/content'
import { EMPTY, logActivity, toggle, useStored } from '../lib/store'
import { dayNumberIST } from '../lib/util'

const R = 80
const SEG = (2 * Math.PI * R) / 6

export function Streak({ page }: { page?: boolean }) {
  return (
    <section id="streak" className="section wrap" aria-labelledby="streak-h">
      <Heading page={page} id="streak-h" lead="Your streak pauses when you lose, and picks up again with your next win. Try it.">Lose a round. Keep your rank.</Heading>
      <Demo />
      <Challenges />
      {page && (
        <div className="grid12 mt-16 lg:mt-24">
          <h2 className="t-title c4">What a win gets you</h2>
          <div className="c8 grid gap-4">
            <p className="t-lead">Every level comes with a certificate that carries its own ID. A recruiter can use that ID to check it's real.</p>
            <p>Levels run from Bronze 2 to Gold 1. You climb by winning debates, showcases and soft-skill competitions.</p>
            <ButtonLink to="/community" variant="secondary" className="justify-self-start">See open competitions</ButtonLink>
          </div>
        </div>
      )}
    </section>
  )
}

function Demo() {
  const [level, setLevel] = useState(0)
  const [usual, setUsual] = useState(0)
  const [paused, setPaused] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const say = (s: string) => setLog((l) => [s, ...l].slice(0, 3))

  const win = () => {
    const next = Math.min(6, level + 1)
    setUsual(Math.min(6, usual + 1))
    say(level === 6 ? 'Won. You stay at Gold 1.' : `Won. ${paused ? 'Streak resumed. ' : ''}Now ${levels[next]}.`)
    setLevel(next)
    setPaused(false)
  }
  const lose = () => {
    setUsual(0)
    setPaused(level > 0)
    say(level ? `Lost. Still ${levels[level]}. Streak paused.` : 'Lost. Nothing to lose yet.')
  }
  const reset = () => { setLevel(0); setUsual(0); setPaused(false); setLog([]) }

  return (
    <div className="grid12 mt-8 items-center lg:mt-12">
      <div className="c4 flex justify-center lg:justify-start">
        <div className="relative w-full max-w-[320px]">
          <svg viewBox="0 0 200 200" className="block w-full -rotate-90" role="img" aria-label={`${level} of 6 levels earned${paused ? ', streak paused' : ''}`}>
            {[...Array(6).keys()].map((i) => {
              const dash = `${SEG - 5} ${2 * Math.PI * R}`
              const rot = `rotate(${i * 60 + 1.8} 100 100)`
              return (
                <g key={i} transform={rot} fill="none">
                  <circle cx="100" cy="100" r={R} stroke="var(--color-ink)" strokeWidth="24" strokeDasharray={dash} />
                  <circle cx="100" cy="100" r={R} stroke="var(--color-canvas)" strokeWidth="20" strokeDasharray={`${SEG - 7} ${2 * Math.PI * R}`} strokeDashoffset="-1" />
                  <circle cx="100" cy="100" r={R} stroke="var(--color-mark)" strokeWidth="20" strokeDasharray={`${i < level ? SEG - 7 : 0} ${2 * Math.PI * R}`} strokeDashoffset="-1" opacity={i < level ? 1 : 0} style={{ transition: 'stroke-dasharray 400ms var(--ease-move)' }} />
                </g>
              )
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="t-card" data-testid="level">{levels[level]}</p>
            <p className="t-control mt-1 flex h-6 items-center gap-1 text-mute">{paused && <><Pause size={18} fill="currentColor" aria-hidden="true" />Paused</>}</p>
          </div>
        </div>
      </div>
      <div className="c8">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={win}>Win a round</button>
          <button type="button" className="btn btn-secondary" onClick={lose}>Lose a round</button>
          <button type="button" className="btn btn-ghost ml-2" onClick={reset}><RotateCcw size={20} aria-hidden="true" />Start over</button>
        </div>
        <div className="mt-8 grid gap-6">
          <Track name="InteractUp" value={level} note={paused ? 'Paused, waiting for your next win' : level ? levels[level] : 'Win a round to begin'} />
          <Track name="A usual streak" value={usual} note={usual ? `${usual} in a row` : level ? 'Back to zero' : 'Win a round to begin'} plain />
        </div>
        <ul aria-live="polite" className="t-control mt-6 h-32 overflow-hidden border-t border-rule pt-3 font-medium">
          {log.length ? log.map((l, i) => <li key={i} className={i ? 'text-mute' : ''}>{l}</li>) : <li className="text-mute">Win twice, then lose, and compare the two rows.</li>}
        </ul>
        <p className="t-label font-medium text-mute">A demonstration. It assumes one win moves you up one level, and it doesn't affect a real rank.</p>
      </div>
    </div>
  )
}

function Track({ name, value, note, plain }: { name: string; value: number; note: string; plain?: boolean }) {
  return (
    <div>
      <p className="t-control flex max-w-none justify-between gap-x-4 max-sm:flex-col"><span>{name}</span><span className="flex-1 font-medium text-mute sm:text-right">{note}</span></p>
      <div className="mt-2 grid grid-cols-6 gap-1" aria-hidden="true">
        {[...Array(6).keys()].map((i) => <span key={i} className={`h-6 border border-field ${i < value ? (plain ? 'bg-field' : 'bg-mark text-on-mark') : ''}`} />)}
      </div>
    </div>
  )
}

function Challenges() {
  const [done, setDone] = useStored<string[]>('challenges', EMPTY)
  const today = dayNumberIST() % challenges.length
  const n = challenges.filter((_, i) => done.includes(String(i))).length
  const level = Math.floor(n / 2)
  const flip = (i: number) => {
    if (!done.includes(String(i))) logActivity(`Challenge done: ${challenges[i]}`)
    setDone((d) => toggle(d, String(i)))
  }
  return (
    <div className="mt-16 border-t-2 border-line pt-8">
      <div className="grid12 items-end">
        <div className="c7">
          <h3 className="t-title">Twelve small challenges</h3>
          <p className="mt-3">Do one a day, in any order. Every two you finish fills a level of your practice ladder.</p>
        </div>
        <div className="c5">
          <p className="t-control flex max-w-none justify-between gap-4"><span data-testid="tier">{levels[level]}</span><span className="font-medium text-mute tabular-nums">{n} of 12 done</span></p>
          <div role="progressbar" aria-label="Practice ladder" aria-valuemin={0} aria-valuemax={12} aria-valuenow={n} aria-valuetext={`${n} of 12, ${levels[level]}`} className="relative mt-2 h-6 border border-field bg-card">
            <div className="h-full bg-mark text-on-mark" style={{ width: `${(n / 12) * 100}%`, transition: 'width 400ms var(--ease-move)' }} />
            {[1, 2, 3, 4, 5].map((i) => <span key={i} className="absolute inset-y-0 w-px bg-ink" style={{ left: `${(i / 6) * 100}%` }} />)}
          </div>
          <p className="t-label mt-2 text-mute">{level === 6 ? 'All twelve done.' : `${2 - (n % 2)} more for ${levels[level + 1]}.`}</p>
          <p className="t-label text-mute">This is practice, separate from your competition rank.</p>
        </div>
      </div>
      <ul className="mt-8 grid gap-x-6 border-t border-rule md:grid-cols-2">
        {challenges.map((c, i) => {
          const on = done.includes(String(i))
          return (
            <li key={c} className="border-b border-rule">
              <button type="button" role="checkbox" aria-checked={on} onClick={() => flip(i)} className="group flex min-h-14 w-full items-center gap-4 py-2 text-left">
                <span className={`grid size-8 shrink-0 place-items-center rounded-[min(var(--r-card),6px)] border-2 border-field ${on ? 'bg-mark text-on-mark' : 'bg-card'}`}>{on && <Check size={22} strokeWidth={3} aria-hidden="true" />}</span>
                <span className="t-control font-medium group-hover:text-link">{c}</span>
                {i === today && <span className="tag ml-auto shrink-0">Today</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className={`btn btn-ghost mt-3 ${n ? '' : 'invisible'}`} onClick={() => setDone([])}>Clear my challenges</button>
    </div>
  )
}
