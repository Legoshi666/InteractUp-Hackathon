import { Clock3 } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ButtonLink } from '../components/ui'
import { audiences, CHECKED, openNow, week, type AudienceId } from '../data/content'
import { useActivity, useStored } from '../lib/store'
import { weekdayIST } from '../lib/util'

const roles: Record<AudienceId, string> = { students: 'Student', colleges: 'College', brands: 'Company', startups: 'Founder' }

/** Compact welcome banner, so the feed starts on the first screen. */
export function Hero() {
  const [params] = useSearchParams()
  const [who, setWho] = useStored<string>('audience', '')
  const asked = params.get('for')
  useEffect(() => { if (audiences.some((a) => a.id === asked)) setWho(asked!) }, [asked, setWho])
  const role = audiences.find((a) => a.id === who)
  return (
    <section id="top" aria-labelledby="top-h" className="wrap pt-4">
      <div id="start" className="welcome card">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 id="top-h" className="welcome-h">You don't have to be great to start. <span className="mark">Start to be great.</span></h1>
            <p className="mt-2">A free community for speaking up: debates, wellness circles and live projects, run by students across India.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Show shortcuts for">
          {audiences.map((a) => <button key={a.id} type="button" className="pill" aria-pressed={a.id === who} onClick={() => setWho(a.id === who ? '' : a.id)}>{roles[a.id]}</button>)}
        </div>
        <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-5" aria-live="polite">
          {role
            ? role.shortcuts.map((s) => <Link key={s.label} to={s.to} className="link t-control inline-flex min-h-11 items-center">{s.label}</Link>)
            : <><span className="t-label font-medium text-mute">Pick a role for shortcuts, or</span><ButtonLink to="/speak" variant="ghost">Try 30s Speak Booth</ButtonLink></>}
        </div>
      </div>
    </section>
  )
}

/** What is on, by day, plus what this visitor has just done. Nothing here is invented activity. */
export function Pulse() {
  const today = weekdayIST()
  const activity = useActivity()
  const next = [...week.keys()].map((i) => (today + i) % 7).find((d) => week[d].what)!
  const line = week[today].what ? `Today: ${week[today].what!.toLowerCase()}.` : `Nothing fixed today. Next up: ${week[next].what!.toLowerCase()} on ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][next]}.`
  return (
    <section aria-labelledby="pulse-h" className="mt-12 lg:mt-16">
      <div className="grid12">
        <div className="c5">
          <h2 id="pulse-h" className="t-card">Community pulse</h2>
          <p className="mt-2">{line}</p>
          <ol className="mt-4 grid grid-cols-7 gap-1" aria-label="The usual week">
            {week.map((d, i) => (
              <li key={d.day} aria-current={i === today ? 'date' : undefined} className={`flex flex-col items-center rounded-card border pt-2 pb-3 ${i === today ? 'border-line bg-solid text-on-solid' : 'border-rule'}`}>
                <span className="t-label">{d.day}</span>
                <svg viewBox="0 0 24 40" className="mt-2 h-10 w-6" aria-hidden="true">
                  {d.what
                    ? <path d="M4 14v12M12 4v32M20 10v20" stroke={i === today ? 'var(--color-solid-accent)' : 'var(--color-ink)'} strokeWidth="4" />
                    : <path d="M4 18v4M12 18v4M20 18v4" stroke="var(--color-field)" strokeWidth="4" />}
                </svg>
                <span className="sr-only">{d.what ?? 'Nothing fixed'}</span>
              </li>
            ))}
          </ol>
          <p className="t-label mt-2 font-medium text-mute">Monday and Wednesday: fluency batches. Weekends: debates.</p>
        </div>
        <div className="c4">
          <h3 className="t-card">Open for entries</h3>
          <ul className="mt-3 border-t border-rule">
            {openNow.map((o) => (
              <li key={o.name} className="border-b border-rule">
                <a href={o.href} target="_blank" rel="noreferrer" className="group flex min-h-12 flex-wrap items-center justify-between gap-x-4 py-2">
                  <span className="t-control text-link underline-offset-4 group-hover:underline">{o.name}<span className="sr-only"> (opens Unstop in a new tab)</span></span>
                  <span className="t-label font-medium text-mute">{o.note}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="t-label mt-2 font-medium text-mute">Listed as open on {CHECKED}.</p>
        </div>
        <div className="c3" aria-live="polite">
          <h3 className="t-card">Your activity</h3>
          {activity.length ? (
            <ul className="mt-3 grid gap-3">
              {activity.slice(0, 3).map((a) => <li key={a.at} className="t-control flex gap-2 font-medium"><Clock3 size={20} aria-hidden="true" className="shrink-0" />{a.text}</li>)}
            </ul>
          ) : <p className="mt-2 text-mute">Try the booth or mark an event as going, and it shows up here. Only you can see it.</p>}
        </div>
      </div>
    </section>
  )
}
