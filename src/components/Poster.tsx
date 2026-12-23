import { useState } from 'react'
import type { EventItem } from '../data/content'

const available = new Set(__COMMUNITY_FILES__)
export const posterAlt = (e: EventItem) =>
  `Poster for ${e.title}${e.who ? `, with ${e.who}${e.role ? `, ${e.role}` : ''}` : ''}. ${e.when}.`

/** A poster set in type, used when InteractUp has not supplied an image. */
export function Notice({ e }: { e: EventItem }) {
  const big = e.big ?? e.title
  const longest = Math.max(...big.split(' ').map((w) => w.length))
  const size = `${Math.min(30, 132 / longest)}cqw`
  const dark = e.type === 'clips'
  return (
    <div className="notice" role="img" aria-label={posterAlt(e)}>
      <div className={`notice-in ${dark ? 'bg-solid text-on-solid' : e.art === 'flip' || e.art === 'meet' ? 'bg-mark text-on-mark' : 'bg-card text-ink'}`}>
        <p className="notice-s">{e.title === big ? 'Argue for. Then argue against.' : e.title}</p>
        <div className="my-auto">
          {e.art === 'minute' ? (
            <svg viewBox="0 0 200 200" className="mx-auto block w-[88%]">
              <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="12" />
              <circle cx="100" cy="100" r="88" fill="none" stroke="var(--color-solid-accent)" strokeWidth="12" strokeDasharray="415 553" transform="rotate(-90 100 100)" />
              <text x="100" y="140" textAnchor="middle" fill="currentColor" style={{ font: '800 100px var(--font-head)' }}>60</text>
            </svg>
          ) : (
            <>
              <p className="notice-big" style={{ fontSize: size, maxWidth: 'none' }}>{big}</p>
              {e.art === 'flip' && (
                <p className="notice-big -scale-100 bg-solid text-right text-solid-accent" style={{ fontSize: size, maxWidth: 'none', marginInline: '-7cqw', padding: '3cqw 7cqw 1cqw' }}>{big}</p>
              )}
              {e.art === 'press' && (
                <svg viewBox="0 0 200 44" className="mt-[5cqw] block w-full" fill="none" stroke="var(--color-solid-accent)" strokeWidth="6">
                  {[8, 34, 18, 42, 26, 12, 38, 22, 30, 10, 40, 16, 24].map((h, i) => <path key={i} d={`M${6 + i * 15.6} ${22 - h / 2}v${h}`} />)}
                </svg>
              )}
              {e.art === 'meet' && (
                <svg viewBox="0 0 200 60" className="mt-[6cqw] block w-full" fill="none" stroke="currentColor" strokeWidth="5">
                  <path d="M4 6h84v32H40L26 52V38H4zM112 6h84v32h-22v14l-14-14h-48z" />
                </svg>
              )}
            </>
          )}
        </div>
        <div className={`notice-foot border-t-2 pt-[3cqw] ${e.who ? 'notice-extra' : ''} border-current`}>
          {e.who && <p className="notice-s">{e.who}{e.role && <span className="block font-medium">{e.role}</span>}</p>}
          <p className={`notice-s font-medium`}>{e.when}</p>
        </div>
      </div>
    </div>
  )
}

/** Shows the real poster whole, or a typeset notice if the file is missing or fails. */
export function Poster({ e, eager = false, className = '' }: { e: EventItem; eager?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!e.file || !available.has(e.file) || failed) return <div className={className}><Notice e={e} /></div>
  return (
    <img
      src={`/assets/community/web/${e.file}`}
      width={e.w}
      height={e.h}
      alt={posterAlt(e)}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`t-label block h-auto bg-card ${className}`}
      style={{ maxWidth: `min(100%, ${e.w}px)` }}
    />
  )
}
