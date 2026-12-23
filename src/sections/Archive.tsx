import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Poster } from '../components/Poster'
import { ButtonLink, Heading, Modal, Pill, Reveal } from '../components/ui'
import { announcements, events, eventTypes, type EventItem } from '../data/content'

export function Archive({ page }: { page?: boolean }) {
  const [params, setParams] = useSearchParams()
  const raw = params.get('type')
  const type = eventTypes.find((t) => t.id === raw)?.id ?? 'all'
  const [more, setMore] = useState(false)
  const [at, setAt] = useState<number | null>(null)
  const [last, setLast] = useState(0)
  const list = events.filter((e) => type === 'all' || e.type === type)
  const shown = page || more || type !== 'all' ? list : list.slice(0, 7)
  if (at !== null && at !== last) setLast(at)
  const item: EventItem | undefined = list[last] ?? list[0]

  const filter = (id: string) => {
    setMore(false)
    setParams((p) => { if (id === 'all') p.delete('type'); else p.set('type', id); return p }, { replace: true, preventScrollReset: true })
  }
  const step = (n: number) => setAt((i) => (i === null ? i : (i + n + list.length) % list.length))
  useEffect(() => {
    if (at === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })
  const [touch, setTouch] = useState<number | null>(null)

  return (
    <section id="archive" className="section wrap" aria-labelledby="archive-h">
      <Reveal>
        <Heading page={page} id="archive-h" lead="Posters and notices from past sessions. Open one to see who spoke and what it was about.">Every talk, debate and meetup, on the wall.</Heading>
        <div role="group" aria-label="Filter events" className="mt-8 flex flex-wrap gap-2">
          <Pill on={type === 'all'} onClick={() => filter('all')} count={events.length}>All</Pill>
          {eventTypes.map((t) => <Pill key={t.id} on={type === t.id} onClick={() => filter(t.id)} count={events.filter((e) => e.type === t.id).length}>{t.label}</Pill>)}
        </div>
        <p className="sr-only" aria-live="polite">{list.length} events</p>

        <ul className="archive-grid mt-6 grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-6">
          {shown.map((e, i) => {
            const wide = !!e.w && !!e.h && e.w > e.h * 1.5
            return (
              <li key={e.id} className={wide ? 'col-span-2' : ''}>
                <button type="button" onClick={() => setAt(i)} aria-label={`Open ${e.title}`} className="group block w-full text-left">
                  <span className={`poster-mount flex items-center justify-center border border-rule bg-card p-2 group-hover:border-ink ${wide ? 'aspect-[1.66]' : 'aspect-[4/5]'}`}>
                    <Poster e={e} className={e.file ? '!w-auto max-h-full object-contain' : 'w-full'} />
                  </span>
                  <span className="t-control mt-3 block text-ink group-hover:text-link">{e.title}</span>
                  <span className="t-label mt-1 block font-medium text-mute">{e.who ?? e.when}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {shown.length < list.length && <button type="button" className="btn btn-secondary mt-8" onClick={() => setMore(true)}>Show all {list.length} events</button>}

        <div className="grid12 mt-16 border-t-2 border-line pt-8">
          <h3 className="t-title c5">Announcements</h3>
          <ul className="c7">
            {announcements.map((a) => (
              <li key={a.title} className="grid gap-x-6 gap-y-1 border-b border-rule py-4 first:pt-0 sm:grid-cols-[144px_1fr]">
                <p className="t-label pt-1 text-mute">{a.date}</p>
                <div><h4 className="t-card">{a.title}</h4><p className="mt-1">{a.text}</p>{a.to && <Link className="link t-control inline-flex min-h-11 items-center" to={a.to}>See what's open</Link>}</div>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Modal wide open={at !== null} onClose={() => setAt(null)} label="Event poster" closeLabel="Close poster">
        {item && (
          <div data-testid="lightbox" onTouchStart={(e) => setTouch(e.changedTouches[0].clientX)} onTouchEnd={(e) => {
            const dx = touch === null ? 0 : e.changedTouches[0].clientX - touch
            if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1)
            setTouch(null)
          }}>
            <div className="grid items-start gap-6 pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-8 md:pt-0">
              <div className="flex justify-center md:min-h-[560px] md:items-center">
                <Poster key={item.id} e={item} eager className={item.file ? '!w-auto max-h-[48dvh] border border-rule object-contain md:max-h-[72dvh]' : 'w-full max-w-[260px] border border-rule md:max-w-[400px]'} />
              </div>
              <div className="md:pt-12">
                <p className="t-label text-mute" aria-live="polite">{last + 1} of {list.length}</p>
                <h2 className="t-title mt-2 text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)]">{item.title}</h2>
                {item.who && <p className="t-control mt-3">{item.who}{item.role && <span className="block font-medium text-mute">{item.role}</span>}</p>}
                <p className="t-control mt-3 font-medium">{item.when}</p>
                <p className="mt-4">{item.text}</p>
                {item.type === 'clips'
                  ? <ButtonLink to={item.href!} variant="secondary" className="mt-6">Find clips on Instagram</ButtonLink>
                  : <p className="t-label mt-4 text-mute">{item.file ? 'From a past listing. Any QR code on the poster may no longer work.' : 'From a past listing. This version is typeset from the event details.'}</p>}
              </div>
            </div>
            <div className="mt-6 flex justify-between gap-3 border-t border-rule pt-4">
              <button type="button" className="btn btn-secondary" onClick={() => step(-1)}><ChevronLeft size={20} aria-hidden="true" />Previous</button>
              <button type="button" className="btn btn-secondary" onClick={() => step(1)}>Next<ChevronRight size={20} aria-hidden="true" /></button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
