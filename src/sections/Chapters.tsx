import { List, Map as MapIcon, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ButtonLink, Heading, Modal, Pill, Reveal } from '../components/ui'
import { activities, chapters, type Chapter, type Region } from '../data/content'
import { whatsapp } from '../lib/util'

const regions: Region[] = ['North', 'South', 'East', 'West']

export function Chapters({ page }: { page?: boolean }) {
  const [q, setQ] = useState('')
  const [region, setRegion] = useState<Region | 'All'>('All')
  const [focus, setFocus] = useState('All')
  const [view, setView] = useState<'list' | 'map'>('list')
  const [params, setParams] = useSearchParams()
  const openId = params.get('open')
  const current = chapters.find((c) => c.id === openId)
  // Keep the last chapter on screen while the dialog closes.
  const [last, setLast] = useState<Chapter | undefined>(current)
  if (current && current !== last) setLast(current)

  const open = (id: string | null) =>
    setParams((p) => { if (id) p.set('open', id); else p.delete('open'); return p }, { replace: true, preventScrollReset: true })

  const found = useMemo(() => {
    const s = q.trim().toLowerCase()
    return chapters.filter((c) =>
      (region === 'All' || c.region === region) && (focus === 'All' || c.focus.includes(focus)) &&
      (!s || `${c.city} ${c.region} ${c.focus.join(' ')}`.toLowerCase().includes(s)))
  }, [q, region, focus])
  const untouched = !q && region === 'All' && focus === 'All'
  const shown = !page && untouched ? found.slice(0, 6) : found
  const clear = () => { setQ(''); setRegion('All'); setFocus('All') }

  return (
    <section id="chapters" className="section wrap" aria-labelledby="chapters-h">
      <Reveal>
        <div className="grid12 items-end">
          <Heading page={page} id="chapters-h" className="c8" lead="Search by city or by what you'd like to do.">Find InteractUp on your campus.</Heading>
          <p className="c4 t-control rounded-card border border-line p-4 font-medium"><strong>Sample directory.</strong> InteractUp has 45+ campuses, but no public list yet. These 12 entries show how it will work.</p>
        </div>

        <div className="mt-8 grid gap-4 lg:mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-[420px]">
              <label htmlFor="ch-q" className="sr-only">Search chapters by city or activity</label>
              <Search size={20} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
              <input id="ch-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try Pune or debate" className="field !pl-11" autoComplete="off" />
            </div>
            <div role="group" aria-label="View" className="flex gap-2">
              <Pill on={view === 'list'} onClick={() => setView('list')}><List size={20} aria-hidden="true" />List</Pill>
              <Pill on={view === 'map'} onClick={() => setView('map')}><MapIcon size={20} aria-hidden="true" />Map</Pill>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <div role="group" aria-label="Region" className="flex flex-wrap gap-2">
              {(['All', ...regions] as const).map((r) => <Pill key={r} on={region === r} onClick={() => setRegion(r)}>{r === 'All' ? 'All India' : r}</Pill>)}
            </div>
            <div role="group" aria-label="Activity" className="flex flex-wrap gap-2">
              {activities.map((a) => <Pill key={a} on={focus === a} onClick={() => setFocus(focus === a ? 'All' : a)}>{a}</Pill>)}
            </div>
          </div>
          <p className="t-label text-mute" aria-live="polite">{untouched ? `${chapters.length} sample chapters` : `${found.length} of ${chapters.length} sample chapters`}</p>
        </div>

        {found.length === 0 ? (
          <div className="mt-4 border-y border-line py-8">
            <p className="t-card">{q.trim() ? `No chapter at "${q.trim()}" yet.` : 'No chapter matches those filters.'}</p>
            <p className="mt-2">You could be the one who starts it.</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <ButtonLink to={whatsapp(`Hello InteractUp, I'd like to start a chapter${q.trim() ? ` at ${q.trim()}` : ''}.`)}>Start a chapter</ButtonLink>
              <button type="button" className="btn btn-ghost" onClick={clear}>Clear search</button>
            </div>
          </div>
        ) : view === 'list' ? (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c.id)} className="card group flex h-full w-full flex-col items-start p-5 text-left hover:border-line">
                  <span className="flex w-full items-start justify-between gap-3"><span className="t-card group-hover:text-link">{c.city}</span><span className="tag shrink-0 text-mute">Sample</span></span>
                  <span className="t-control mt-2 font-medium text-mute">{c.focus.join(', ')}</span>
                  <span className="t-control mt-1 font-medium text-mute">Meets on {c.meets}</span>
                  <span className="t-control mt-4 text-link underline underline-offset-4">View chapter</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <TileMap found={found} open={open} />}

        {view === 'list' && shown.length < found.length && <ButtonLink to="/chapters" variant="secondary" className="mt-6">See all {found.length} chapters</ButtonLink>}

        <div id="start-chapter" className="mt-12 flex flex-col gap-6 border-t-2 border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div><h3 className="t-card">Not on the list?</h3><p className="mt-2">You need a few interested students and one person at the college who'll say yes. We help with the rest.</p></div>
          <ButtonLink to={whatsapp("Hello InteractUp, I'd like to start a chapter. My college is ")} variant="secondary" className="shrink-0 self-start">Start a chapter</ButtonLink>
        </div>
        {page && (
          <div className="grid12 mt-16 lg:mt-24">
            <h2 className="t-title c5">What a college gets</h2>
            <ul className="c7 border-t border-line">
              {[['Competitions on campus', 'Debate and leadership events open to every department.'], ['Live projects', 'Industry work students can do near campus.'], ['Internship routes', "Openings that fit the college's own calendar."], ['International meets', 'Selected students join monthly sessions with delegates from other countries.'], ['Immersion programmes', 'Multi-day cohorts, including the New Delhi edition.']].map(([a, b]) => (
                <li key={a} className="border-b border-rule py-4"><h3 className="t-card">{a}</h3><p className="mt-1">{b}</p></li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>

      <Modal open={!!current} onClose={() => open(null)} label={last ? `${last.city} sample chapter` : 'Chapter'}>
        {last && (
          <div data-testid="chapter-modal">
            <span className="tag">Sample entry</span>
            <h2 className="t-title mt-3 pr-10">{last.city} chapter</h2>
            <p className="t-lead mt-4">{last.about}</p>
            <dl className="t-control mt-6 border-t border-line">
              {[['Region', last.region], ['Meets on', last.meets], ['Activities', last.focus.join(', ')], ['Cost', 'Free to join'], ['Chapter lead', 'To be confirmed by InteractUp']].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] gap-4 border-b border-rule py-3"><dt className="text-mute">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
              <ButtonLink to={whatsapp(`Hello InteractUp, I'd like to join a chapter in ${last.city}. My name is `)}>Apply to join</ButtonLink>
              <button type="button" className="btn btn-ghost" onClick={() => open(null)}>Back to chapters</button>
            </div>
            <p className="t-label mt-3 text-mute">Opens WhatsApp with a message you can edit first.</p>
          </div>
        )}
      </Modal>
    </section>
  )
}

function TileMap({ found, open }: { found: Chapter[]; open: (id: string) => void }) {
  return (
    <div className="mt-4">
      <ul className="grid max-w-[760px] grid-cols-5 gap-1 sm:gap-2" style={{ gridTemplateRows: 'repeat(7, minmax(64px, auto))' }} aria-label="Chapters by rough position in India">
        {chapters.map((c) => {
          const on = found.includes(c)
          return (
            <li key={c.id} style={{ gridColumn: c.map[0], gridRow: c.map[1] }}>
              <button type="button" disabled={!on} onClick={() => open(c.id)} className="t-label flex h-full min-h-16 w-full flex-col items-start justify-end rounded-card border border-line bg-card p-1.5 text-left hover:text-link disabled:border-dashed disabled:border-field disabled:bg-transparent disabled:text-mute sm:p-3 sm:text-[1.0625rem]">{c.city}</button>
            </li>
          )
        })}
      </ul>
      <p className="t-label mt-3 font-medium text-mute">Rough positions, not to scale. Dashed tiles don't match your filters.</p>
    </div>
  )
}
