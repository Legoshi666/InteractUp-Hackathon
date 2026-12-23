import { Link } from 'react-router-dom'
import { INSTAGRAM, LINKEDIN, whatsapp } from '../lib/util'
import { Logo } from './Header'
import { ButtonLink } from './ui'

const cols: [string, [string, string][]][] = [
  ['Take part', [['Speak Booth', '/speak'], ['Find a circle', '/community#matcher'], ['Streak Arena', '/streak'], ['Events and talks', '/archive']]],
  ['Organisations', [['Delhi Immersion', '/immersion'], ['Start a chapter', '/chapters#start-chapter'], ['Audits and research', '/brands'], ['Startup Launchpad', '/launchpad']]],
  ['About', [['Committee', '/people'], ['Community Fund', '/people#fund'], ['Brand kit', '/brands#brand-kit'], ['Privacy', '/privacy']]],
  ['Contact', [['WhatsApp', whatsapp('Hello InteractUp, ')], ['LinkedIn', LINKEDIN], ['Instagram', INSTAGRAM]]],
]

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap pt-16 pb-24">
        <div className="flex flex-col items-start gap-6 border-b border-rule pb-12 md:flex-row md:items-end md:justify-between">
          <p className="t-title max-w-[14ch] text-ink">Your turn. Try a <span className="whitespace-nowrap">30-second</span> topic.</p>
          <ButtonLink to="/speak">Open the booth</ButtonLink>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 gap-y-8 py-12 md:grid-cols-4">
          {cols.map(([name, links]) => (
            <div key={name}>
              <h2 className="t-card max-[359px]:text-[1.0625rem]">{name}</h2>
              <ul className="mt-2">
                {links.map(([label, to]) => (
                  <li key={label}>
                    {to.startsWith('/')
                      ? <Link to={to} className="t-control flex min-h-11 items-center font-medium underline-offset-4 hover:text-link hover:underline">{label}</Link>
                      : <a href={to} target="_blank" rel="noreferrer" className="t-control flex min-h-11 items-center font-medium underline-offset-4 hover:text-link hover:underline">{label}<span className="sr-only"> (opens in a new tab)</span></a>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-4 border-t border-rule pt-6 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="t-label">Run by students in India. Free to join. Paid programmes are marked.</p>
        </div>
      </div>
    </footer>
  )
}
