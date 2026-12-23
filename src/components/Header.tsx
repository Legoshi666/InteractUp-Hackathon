import { Ellipsis, Flame, HeartHandshake, Images, MapPin, Menu, MessagesSquare, Mic, PanelLeftClose, PanelLeftOpen, Plane, Rocket, Store, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { audiences, stats, type AudienceId } from '../data/content'
import { EMPTY, useStored } from '../lib/store'
import { topicOfTheDay } from '../sections/Booth'
import { ButtonLink, Modal } from './ui'

const groups = [
  { name: 'Community', links: [
    { to: '/community', label: 'Feed and circles', note: 'What is on, and which group fits' },
    { to: '/archive', label: 'Events and talks', note: 'Posters, clips and announcements' },
    { to: '/people', label: 'Committee and fund', note: 'Who runs InteractUp' } ] },
  { name: 'Practice', links: [
    { to: '/speak', label: '30-second Speak Booth', note: 'One topic, no audience' },
    { to: '/community#matcher', label: 'Circle Matcher', note: 'Three questions' },
    { to: '/streak', label: 'Streak Arena', note: 'Lose a round, keep your rank' } ] },
  { name: 'Campuses', links: [
    { to: '/chapters', label: 'Campus chapters', note: 'Find one or start one' },
    { to: '/immersion', label: 'New Delhi Immersion', note: '2 to 7 days, from ₹3,000 a day' } ] },
  { name: 'Partners', links: [
    { to: '/brands', label: 'Audits and research', note: 'Student teams in the field' },
    { to: '/brands#brand-kit', label: 'Brand kit', note: 'Colours, one click to copy' },
    { to: '/launchpad', label: 'Startup Launchpad', note: 'Pitch in three steps' } ] },
]

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-head text-[1.375rem] leading-none max-[359px]:text-[1rem] font-extrabold text-ink">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0 max-[359px]:hidden" aria-hidden="true">
        <path d="M2 3h28v20H15l-8 7v-7H2z" fill="currentColor" />
        <path d="M9 11v4M14 8v10M19 10v6M24 12v2" stroke="var(--color-mark)" strokeWidth="3" strokeLinecap="square" />
      </svg>
      InteractUp
    </span>
  )
}

const channels = [
  { to: '/', label: 'Feed', Icon: MessagesSquare }, { to: '/speak', label: 'Speak Booth', Icon: Mic },
  { to: '/community#matcher', label: 'Circles', Icon: Users }, { to: '/streak', label: 'Streak Arena', Icon: Flame },
  { to: '/chapters', label: 'Chapters', Icon: MapPin }, { to: '/immersion', label: 'Immersion', Icon: Plane },
  { to: '/launchpad', label: 'Startup Lab', Icon: Rocket }, { to: '/brands', label: 'Brand & Audits', Icon: Store },
  { to: '/archive', label: 'Gallery', Icon: Images }, { to: '/people', label: 'Team', Icon: HeartHandshake },
]

/** Desktop channel list. Folds down to icons, and remembers the choice. */
export function Sidebar() {
  const { pathname } = useLocation()
  const [slim, setSlim] = useStored<boolean>('sidebar', false)
  return (
    <aside className="sidebar" data-slim={slim || undefined}>
      <Link to="/" aria-label="InteractUp home" className="sidebar-logo"><Logo /></Link>
      <nav aria-label="Channels">
        {channels.map((l) => (
          <Link key={l.to} to={l.to} aria-current={pathname === l.to.split('#')[0] ? 'page' : undefined} aria-label={l.label} title={slim ? l.label : undefined} className="channel">
            <l.Icon size={20} aria-hidden="true" className="shrink-0" /><span>{l.label}</span>
          </Link>
        ))}
      </nav>
      <button type="button" className="channel mt-auto" aria-expanded={!slim} aria-label={slim ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setSlim(!slim)}>
        {slim ? <PanelLeftOpen size={20} aria-hidden="true" /> : <PanelLeftClose size={20} aria-hidden="true" />}<span>Collapse</span>
      </button>
    </aside>
  )
}

/** Compact top bar: where you are, and one action. */
export function Header() {
  const [hub, setHub] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => { setHub(false) }, [pathname, hash])
  const here = channels.find((l) => l.to.split('#')[0] === pathname)?.label ?? 'InteractUp'
  return (
    <>
      <header className="site-header sticky top-0 z-40 border-b border-rule bg-card">
        <div className="wrap flex h-14 items-center gap-3">
          <Link to="/" aria-label="InteractUp home" className="flex min-h-11 items-center lg:hidden"><Logo /></Link>
          <p className="t-control text-ink max-lg:hidden">{here}</p>
          <div className="ml-auto flex items-center gap-2">
            <ButtonLink to="/speak" className="!min-h-11 !px-4 whitespace-nowrap"><Mic size={18} aria-hidden="true" className="max-sm:hidden" />Try the booth</ButtonLink>
            <button type="button" onClick={() => setHub(true)} aria-haspopup="dialog" className="btn btn-secondary !min-h-11 !px-3 max-lg:!hidden"><Menu size={20} aria-hidden="true" />Explore hub</button>
          </div>
        </div>
      </header>
      <nav aria-label="Tabs" className="tabbar">
        {[channels[0], channels[1], channels[2], channels[3]].map((l) => (
          <Link key={l.to} to={l.to} aria-current={pathname === l.to.split('#')[0] ? 'page' : undefined}><l.Icon size={22} aria-hidden="true" />{l.label.split(' ')[0]}</Link>
        ))}
        <button type="button" onClick={() => setHub(true)} aria-haspopup="dialog"><Ellipsis size={22} aria-hidden="true" />More</button>
      </nav>
      <ExploreHub open={hub} onClose={() => setHub(false)} />
    </>
  )
}

/** Wide screens only. Everything here is also reachable from the page itself. */
export function Rail() {
  return (
    <aside className="rail" aria-label="Today at InteractUp">
      <section className="card p-4" aria-labelledby="rail-m">
        <h2 id="rail-m" className="t-label text-mute">Today's Motion</h2>
        <p className="t-card mt-1 text-ink">{topicOfTheDay().text}</p>
        <ButtonLink to="/speak" variant="secondary" className="mt-4 w-full">Speak on it for 30s</ButtonLink>
      </section>
      <section className="card p-4" aria-labelledby="rail-s">
        <h2 id="rail-s" className="t-label text-mute">The community</h2>
        <dl className="mt-1">
          {stats.map((s) => <div key={s.label} className="flex items-baseline justify-between gap-3 border-b border-rule py-2 last:border-0"><dt className="t-control font-medium">{s.label}</dt><dd className="t-card text-ink">{s.value}</dd></div>)}
        </dl>
        <p className="t-label mt-2 font-normal text-mute">As stated by InteractUp, December 2026. Immersion and one branding group are paid.</p>
      </section>
    </aside>
  )
}

function ExploreHub({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [who, setWho] = useStored<string>('audience', '')
  const [saved] = useStored<string[]>('saved', EMPTY)
  const [rsvp] = useStored<string[]>('rsvp', EMPTY)
  const [done] = useStored<string[]>('challenges', EMPTY)
  const audience = audiences.find((a) => a.id === who)
  return (
    <Modal side open={open} onClose={onClose} label="Explore hub" closeLabel="Close Explore hub">
      <h2 className="t-title pr-12">Explore hub</h2>
      <section className="mt-6" aria-labelledby="hub-who">
        <h3 id="hub-who" className="t-card">{audience ? 'Your shortcuts' : 'Who are you here as?'}</h3>
        {audience ? (
          <>
            <ul className="mt-3 divide-y divide-rule border-y border-rule">
              {audience.shortcuts.map((s) => (
                <li key={s.label}><Link to={s.to} onClick={onClose} className="t-control flex min-h-12 items-center text-link hover:underline">{s.label}</Link></li>
              ))}
            </ul>
            <p className="t-label mt-3 flex flex-wrap items-center gap-x-3 text-mute">
              For {audience.name.toLowerCase()}
              <button type="button" onClick={() => setWho('')} className="link min-h-11">Change</button>
            </p>
          </>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {audiences.map((a) => (
              <button key={a.id} type="button" className="pill" onClick={() => setWho(a.id satisfies AudienceId)}>{a.name}</button>
            ))}
          </div>
        )}
      </section>
      <nav aria-label="All sections" className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {groups.map((g) => (
          <section key={g.name} aria-label={g.name}>
            <h3 className="t-card border-b border-line pb-2">{g.name}</h3>
            <ul>
              {g.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} onClick={onClose} className="group block py-2">
                    <span className="t-control block text-ink group-hover:text-link">{l.label}</span>
                    <span className="t-label block font-medium text-mute">{l.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <section className="mt-8 border-t border-line pt-4" aria-labelledby="hub-mine">
        <h3 id="hub-mine" className="t-card">Kept on this device</h3>
        <dl className="t-control mt-3 grid grid-cols-3 gap-4">
          {[['Saved', saved.length], ['Going', rsvp.length], ['Challenges', done.length]].map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse"><dt className="text-mute">{k}</dt><dd className="t-num">{v}</dd></div>
          ))}
        </dl>
      </section>
    </Modal>
  )
}
