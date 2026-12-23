import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header, Rail, Sidebar } from './components/Header'
import { ButtonLink, Heading, ToastProvider } from './components/ui'
import { Archive } from './sections/Archive'
import { Booth } from './sections/Booth'
import { Brands } from './sections/Brands'
import { Chapters } from './sections/Chapters'
import { Community } from './sections/Community'
import { Hero, Pulse } from './sections/Hero'
import { Immersion } from './sections/Immersion'
import { Launchpad } from './sections/Launchpad'
import { People } from './sections/People'
import { Streak } from './sections/Streak'

const titles: Record<string, string> = {
  '/': 'InteractUp: free public speaking and debate community',
  '/speak': '30-second Speak Booth', '/community': 'Community and Circle Matcher', '/streak': 'Streak Arena',
  '/chapters': 'Campus chapters', '/immersion': 'New Delhi University Immersion', '/brands': 'Audits, research and brand kit',
  '/launchpad': 'Startup Launchpad', '/archive': 'Events, talks and announcements', '/people': 'Committee and Community Fund', '/privacy': 'Privacy',
}

function Home() {
  return (
    <>
      <Hero /><Community /><div className="wrap"><Pulse /></div><Booth /><Streak /><Chapters /><Immersion /><Brands /><Launchpad /><Archive /><People />
    </>
  )
}

function Privacy() {
  return (
    <section className="section wrap">
      <Heading page lead="This website has no accounts and no tracking.">Privacy</Heading>
      <div className="mt-8 grid gap-6">
        <div><h2 className="t-card">Your voice</h2><p className="mt-2">The Speak Booth measures sound inside your browser. We don't record, save or send it. If you switch on word checking, your browser may send audio to its own speech service. That switch is off until you turn it on.</p></div>
        <div><h2 className="t-card">What stays on your device</h2><p className="mt-2">Saved posts, events you marked as going, completed challenges, your booth count and an unfinished pitch. Your name and email are never stored in the draft. Clearing your browser data removes everything.</p></div>
        <div><h2 className="t-card">What you send us</h2><p className="mt-2">Forms open WhatsApp with your message filled in. Nothing reaches InteractUp until you press send there. Google Forms, Unstop and WhatsApp have their own privacy policies.</p></div>
      </div>
    </section>
  )
}

function NotFound() {
  return (
    <section className="section wrap">
      <Heading page lead="The link may be old, or the address may have a typo.">This page isn't on the board.</Heading>
      <ButtonLink to="/" className="mt-8">Go to the homepage</ButtonLink>
    </section>
  )
}

function useNavigationManners(main: React.RefObject<HTMLElement | null>) {
  const { pathname, hash, key } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    document.title = titles[pathname] ? (pathname === '/' ? titles['/'] : `${titles[pathname]} | InteractUp`) : 'Page not found | InteractUp'
  }, [pathname])
  useEffect(() => {
    const initial = first.current
    first.current = false
    if (hash) {
      const go = () => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)))
        el?.scrollIntoView()
        if (el && !initial) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }) }
      }
      const t = setTimeout(go, 0)
      if (initial) document.fonts.ready.then(go)
      return () => clearTimeout(t)
    }
    if (initial) return
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
    // key is included so choosing the same anchor twice still scrolls
  }, [pathname, hash, hash ? key : '', main])
}

export default function App() {
  const main = useRef<HTMLElement>(null)
  useNavigationManners(main)
  return (
    <ToastProvider>
      <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:!top-2 focus:!left-2 focus:z-50 focus:!px-6 focus:!py-3">Skip to content</a>
      <div className="shell">
      <Sidebar />
      <div className="shell-main">
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/speak" element={<Booth page />} />
          <Route path="/community" element={<Community page />} />
          <Route path="/streak" element={<Streak page />} />
          <Route path="/chapters" element={<Chapters page />} />
          <Route path="/immersion" element={<Immersion page />} />
          <Route path="/brands" element={<Brands page />} />
          <Route path="/launchpad" element={<Launchpad page />} />
          <Route path="/archive" element={<Archive page />} />
          <Route path="/people" element={<People page />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      </div>
      <Rail />
      </div>
    </ToastProvider>
  )
}
