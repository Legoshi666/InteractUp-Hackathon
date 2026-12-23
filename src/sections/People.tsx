import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AvatarStack, ButtonLink, Heading, Initials } from '../components/ui'
import { committee, leaders } from '../data/content'
import { whatsapp } from '../lib/util'

const example = [{ name: 'Member A', share: 40 }, { name: 'Member B', share: 30 }, { name: 'Member C', share: 20 }, { name: 'Member D', share: 10 }]

export function People({ page }: { page?: boolean }) {
  const [all, setAll] = useState(false)
  return (
    <section id="people" className="section wrap" aria-labelledby="people-h">
      <Heading page={page} id="people-h" lead="The National Core Committee for 2026–27. Sixteen volunteers, by name.">The people who run this.</Heading>
      <div className="mt-6 flex items-center gap-4"><AvatarStack names={['Megha', 'Nayna', 'Farahan', 'Nishita', 'Indhuja']} /><p className="t-control">Megha, Nayna and 14 others</p></div>

      <div className="grid12 mt-8 items-start lg:mt-12">
        <ul className="c5 grid grid-cols-2 gap-4 lg:gap-6">
          {leaders.map((m) => (
            <li key={m.name}>
              <Initials name={m.name} className="aspect-[4/5] w-full text-[clamp(4rem,2.5rem+4.5vw,6.5rem)] leading-none" />
              <h3 className="t-card mt-3">{m.name}</h3><p className="t-control text-mute">{m.role}</p><p className="mt-1 leading-snug">{m.line}</p>
            </li>
          ))}
        </ul>
        <div className="c7">
          <ul className="border-t border-line sm:grid sm:grid-cols-2 sm:gap-x-6">
            {committee.map((m, i) => (
              <li key={m.name} className={`flex items-center gap-4 border-b border-rule py-3 ${i > 5 && !all ? 'max-sm:hidden' : ''}`}>
                <Initials name={m.name} className="h-15 w-12 shrink-0 text-[1.5rem] leading-none" />
                <div className="min-w-0"><h3 className="t-control">{m.name}<span className="font-medium text-mute">, {m.role}</span></h3><p className="leading-snug">{m.line}</p></div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
          {!all && <button type="button" className="btn btn-secondary sm:!hidden" onClick={() => setAll(true)}>Show all 16</button>}
          <ButtonLink to={whatsapp("Hello InteractUp, I'd like to volunteer. My name is ")}>Volunteer with us</ButtonLink>
          </div>
        </div>
      </div>

      <details id="fund" open={page || undefined} className="group mt-16 border-y-2 border-line">
        <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 hover:text-link [&::-webkit-details-marker]:hidden">
          <span className="t-card">How the Community Fund works</span><Plus size={28} aria-hidden="true" className="shrink-0 group-open:rotate-45" />
        </summary>
        <div className="grid12 pb-8">
          <ol className="c5 border-t border-rule">
            {[['It builds up over the year', "Money goes into one fund during the committee's term."], ['Contributions are recorded', "Each member's share of the total is tracked."], ['It is shared out at the end', 'The whole fund goes back to members in proportion to what they contributed.']].map(([a, b], i) => (
              <li key={a} className="grid grid-cols-[32px_1fr] border-b border-rule py-4"><span className="t-card" aria-hidden="true">{i + 1}</span><div><h3 className="t-card">{a}</h3><p className="mt-1">{b}</p></div></li>
            ))}
          </ol>
          <div className="c7">
            <h3 className="t-card">An example with four members</h3>
            {['Share of contributions', 'Share of the fund'].map((label) => (
              <div key={label} className="mt-4">
                <p className="t-control font-medium">{label}</p>
                <div className="mt-2 flex h-14 border border-line">
                  {example.map((e, i) => (
                    <span key={e.name} style={{ width: `${e.share}%` }} className={`t-label flex items-center overflow-hidden max-xl:justify-center xl:px-3 ${i ? 'border-l border-line' : ''} ${i === 0 ? 'bg-mark text-on-mark' : 'bg-card'}`}><span className="sr-only">{e.name}: </span><span aria-hidden="true" className="max-sm:hidden">{e.name.slice(-1)}&nbsp;</span>{e.share}%</span>
                  ))}
                </div>
              </div>
            ))}
            <p className="mt-4">Member A made 40% of the contributions, so Member A receives 40% of the fund.</p>
            <p className="t-label mt-4 max-w-[60ch] text-mute">This applies to National Core Committee members. It isn't an investment and no amount is guaranteed. <a className="link" target="_blank" rel="noreferrer" href={whatsapp('Hello InteractUp, please send me the full terms of the Community Fund.')}>Ask for the full terms</a>.</p>
          </div>
        </div>
      </details>
    </section>
  )
}
