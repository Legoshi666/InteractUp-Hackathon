import { Check, Mic, MicOff, Play, RotateCcw, Shuffle, Square } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ButtonLink, Heading, Pill, Swap } from '../components/ui'
import { formats } from '../data/content'
import { topics, type Topic } from '../data/topics'
import { useTheme } from '../themes/themes'
import { logActivity, toggle, useStored } from '../lib/store'
import { dayNumberIST, reducedMotion } from '../lib/util'
import { analyse, countFillers, FILLERS, getRecogniser, paceWord, ROUND_S, SAMPLE_MS, sampleLevel, type Reading, type Recogniser } from '../lib/voice'

type Phase = 'ready' | 'asking' | 'countin' | 'recording' | 'short' | 'done'
type Mode = 'mic' | 'practice' | 'demo'
const BARS = 48
const RING = 2 * Math.PI * 92
const NO_MIC = "We can't reach a microphone, so this wave is simulated. Speak anyway: the timer is real. To use your mic, allow it in your browser's site settings."

export const topicOfTheDay = () => topics[dayNumberIST() % topics.length]

export function Booth({ page }: { page?: boolean }) {
  const [topic, setTopic] = useState<Topic>(topicOfTheDay)
  const [phase, setPhase] = useState<Phase>('ready')
  const [mode, setMode] = useState<Mode>('mic')
  const [count, setCount] = useState(3)
  const [left, setLeft] = useState(ROUND_S)
  const [notice, setNotice] = useState('')
  const [reading, setReading] = useState<Reading | null>(null)
  const [trace, setTrace] = useState<number[]>([])
  const [transcript, setTranscript] = useState<string | null>(null)
  const [words, setWords] = useState(false)
  const [rounds, setRounds] = useStored<number>('rounds', 0)
  const canHearWords = typeof window !== 'undefined' && !!getRecogniser()

  const canvas = useRef<HTMLCanvasElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const seen = useRef<Topic[]>([])
  const levels = useRef<number[]>([])
  const run = useRef(0)
  const theme = useTheme()
  const live = useRef<{ stream?: MediaStream; ctx?: AudioContext; raf?: number; timer?: number; rec?: Recogniser; heard: string }>({ heard: '' })
  const finishRef = useRef<() => void>(() => {})

  /** Stops everything and always lets go of the microphone. */
  const release = useCallback(() => {
    const l = live.current
    if (l.raf) cancelAnimationFrame(l.raf)
    if (l.timer) clearInterval(l.timer)
    l.stream?.getTracks().forEach((t) => t.stop())
    if (l.ctx && l.ctx.state !== 'closed') void l.ctx.close()
    if (l.rec) { l.rec.onresult = null; l.rec.abort() }
    live.current = { heard: '' }
  }, [])

  const draw = useCallback((data: number[]) => {
    const c = canvas.current
    const g = c?.getContext('2d')
    if (!c || !g) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = c.clientWidth
    const h = c.clientHeight
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr) }
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    g.fillStyle = getComputedStyle(c).color
    if (reducedMotion()) {
      g.fillRect(0, h / 2 - 8, Math.max(4, w * (data.at(-1) ?? 0)), 16)
      return
    }
    const gap = w / BARS
    const bar = Math.max(2, gap * 0.55)
    const recent = data.slice(-BARS)
    for (let i = 0; i < BARS; i++) {
      const v = recent[i - (BARS - recent.length)] ?? 0
      const bh = Math.max(3, Math.min(1, v) * h)
      g.fillRect(i * gap + (gap - bar) / 2, (h - bh) / 2, bar, bh)
    }
  }, [])

  useEffect(() => {
    draw([])
    const onResize = () => draw(levels.current)
    addEventListener('resize', onResize)
    return () => { removeEventListener('resize', onResize); run.current++; release() }
  }, [draw, release])

  // Repaint the wave in the new colours when the design direction changes.
  useEffect(() => draw(levels.current), [theme, draw])

  const reset = useCallback((message = '') => {
    run.current++
    release()
    levels.current = []
    draw([])
    if (ring.current) ring.current.style.strokeDashoffset = '0'
    setLeft(ROUND_S)
    setPhase('ready')
    setNotice(message)
  }, [draw, release])

  // Leaving the tab ends the round, so the microphone is never on out of sight.
  useEffect(() => {
    if (phase !== 'recording' && phase !== 'countin') return
    const onHide = () => { if (document.hidden) reset('We stopped because you left this tab. Your microphone is off.') }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [phase, reset])

  function record(kind: Mode, analyser: AnalyserNode | null, id: number) {
    const buffer = new Float32Array(analyser?.fftSize ?? 0)
    const start = performance.now()
    let nextSample = 0
    let shown = ROUND_S
    levels.current = []
    setPhase('recording')

    const finish = () => {
      if (run.current !== id) return
      run.current++
      const ms = Math.min(ROUND_S * 1000, performance.now() - start)
      const heard = live.current.rec ? live.current.heard.trim() : null
      const r = analyse(levels.current, ms)
      release()
      const spoke = kind === 'mic' ? r.spoke : r.elapsed
      if (spoke < 5) { setPhase('short'); return }
      const size = Math.max(1, Math.floor(levels.current.length / 96))
      setTrace(Array.from({ length: Math.min(96, levels.current.length) }, (_, i) => Math.max(...levels.current.slice(i * size, i * size + size))))
      setReading(r)
      setTranscript(heard || null)
      setPhase('done')
      if (kind !== 'demo') {
        setRounds((n) => n + 1)
        logActivity(kind === 'mic' ? `You spoke for ${r.spoke} seconds in the booth` : 'You finished a practice round in the booth')
      }
    }
    finishRef.current = finish

    const frame = () => {
      if (run.current !== id) return
      const t = performance.now() - start
      if (t >= ROUND_S * 1000) { finish(); return }
      if (t >= nextSample) {
        nextSample = t + SAMPLE_MS - 4
        let level: number
        if (analyser) {
          analyser.getFloatTimeDomainData(buffer)
          let sum = 0
          for (const v of buffer) sum += v * v
          level = Math.min(1, Math.sqrt(sum / buffer.length) * 6)
        } else level = sampleLevel(t)
        levels.current.push(level)
        draw(levels.current)
      }
      if (ring.current && !reducedMotion()) ring.current.style.strokeDashoffset = String(RING * (t / (ROUND_S * 1000)))
      const s = Math.ceil(ROUND_S - t / 1000)
      if (s !== shown) { shown = s; setLeft(s) }
      live.current.raf = requestAnimationFrame(frame)
    }
    live.current.raf = requestAnimationFrame(frame)
  }

  async function start(want: 'mic' | 'demo') {
    reset()
    const id = ++run.current
    let kind: Mode = want
    let analyser: AnalyserNode | null = null
    if (want === 'mic') {
      setMode('mic')
      setPhase('asking')
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported')
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (run.current !== id) { stream.getTracks().forEach((t) => t.stop()); return }
        live.current.stream = stream
        const ctx = new AudioContext()
        live.current.ctx = ctx
        await ctx.resume()
        if (run.current !== id) return
        analyser = ctx.createAnalyser()
        analyser.fftSize = 1024
        ctx.createMediaStreamSource(stream).connect(analyser)
      } catch {
        if (run.current !== id) return
        release()
        kind = 'practice'
        analyser = null
        setNotice(NO_MIC)
      }
    }
    setMode(kind)
    setCount(3)
    setPhase('countin')
    let n = 3
    live.current.timer = window.setInterval(() => {
      n--
      if (n > 0) { setCount(n); return }
      clearInterval(live.current.timer)
      const Rec = words && kind === 'mic' ? getRecogniser() : undefined
      if (Rec) {
        try {
          const rec = new Rec()
          rec.lang = 'en-IN'
          rec.continuous = true
          rec.interimResults = false
          rec.onresult = (e) => {
            for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) live.current.heard += ` ${e.results[i][0].transcript}`
          }
          rec.onerror = null
          rec.start()
          live.current.rec = rec
        } catch { /* word checking is optional */ }
      }
      record(kind, analyser, id)
    }, 800)
  }

  function shuffle() {
    seen.current = [...seen.current, topic]
    let pool = topics.filter((t) => !seen.current.includes(t))
    if (!pool.length) { seen.current = [topic]; pool = topics.filter((t) => t !== topic) }
    setTopic(pool[Math.floor(Math.random() * pool.length)])
  }

  useEffect(() => {
    const el = result.current
    if (phase !== 'done' || !el) return
    el.focus({ preventScroll: true })
    if (el.getBoundingClientRect().top > innerHeight * 0.6) el.scrollIntoView()
  }, [phase])

  const busy = phase === 'asking' || phase === 'countin' || phase === 'recording'
  const status =
    phase === 'asking' ? 'Your browser will ask to use the microphone.'
    : phase === 'countin' ? (mode === 'demo' ? 'Demo starting' : 'Get ready')
    : phase === 'recording' ? (mode === 'mic' ? 'Recording' : mode === 'demo' ? 'Demo: sample audio' : 'Simulated wave')
    : phase === 'short' ? 'That was a short one. Try again?'
    : phase === 'done' ? 'Finished' : 'Ready when you are'
  const spokenStatus = phase === 'recording' ? (left === 30 ? status : left <= 5 ? '5 seconds left' : left <= 10 ? '10 seconds left' : left <= 20 ? '20 seconds left' : status) : status

  return (
    <section id="speak" className="stage band" aria-labelledby="speak-h">
      <div className="wrap">
        <div className="grid12 items-end">
          <Heading page={page} id="speak-h" className="c8" lead="No sign-up and nobody listening. Afterwards you get a few honest notes about how you spoke.">
            You have 30 seconds. Talk about this.
          </Heading>
          <p className="c4 t-control lg:text-right"><span className="t-num block !text-accent">{rounds}</span>{rounds === 1 ? 'round' : 'rounds'} on this device</p>
        </div>

        <div className="grid12 mt-12 items-start">
          <div className="c7">
            <div className="topic-card surface overflow-hidden rounded-card">
              <div className="flex min-h-[224px] flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="swap">
                  {topics.map((t) => <p key={t.text} data-off="" aria-hidden="true" className="t-title max-w-none">{t.text}</p>)}
                  <p key={topic.text} className="slip-in t-title max-w-none text-ink" data-testid="topic">{topic.text}</p>
                </div>
                <p className="t-label text-mute">{topic.kind === 'Turncoat' ? 'Turncoat: argue for, then against' : topic.kind === 'Easy' ? 'Easy start' : 'Take a side'}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-6 border-t-2 border-dashed border-field px-6 py-2 sm:px-8">
                <button type="button" onClick={shuffle} disabled={busy} className="t-control flex min-h-11 items-center gap-2 text-link underline-offset-4 hover:underline disabled:text-mute disabled:no-underline">
                  <Shuffle size={20} aria-hidden="true" /><Swap show={busy ? 1 : 0} options={['Shuffle topic', 'Topic locked']} />
                </button>
                <span className="t-label text-mute">{topics.length} topics</span>
              </div>
            </div>

            <Swap as="div" className="mt-6" show={busy ? 1 : 0} options={[
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn btn-primary" onClick={() => start('mic')}><Mic size={20} aria-hidden="true" /><Swap show={phase === 'done' || phase === 'short' ? 1 : 0} options={['Start speaking', 'Go again']} /></button>
                <button type="button" className="btn btn-secondary" onClick={() => start('demo')}><Play size={20} aria-hidden="true" />Watch a demo</button>
              </div>,
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn btn-secondary" onClick={() => reset()}>Cancel</button>
                {phase === 'recording' && <button type="button" className="btn btn-primary" onClick={() => finishRef.current()}><Square size={18} aria-hidden="true" fill="currentColor" />Finish early</button>}
              </div>,
            ]} />
            <div className="swap mt-4">
              <p data-off="" aria-hidden="true" className="notice-line t-label">{NO_MIC}</p>
              {notice && <p role="status" className="notice-line t-label"><MicOff size={20} aria-hidden="true" className="absolute top-3 left-3 text-accent" />{notice}</p>}
                <div data-off={notice ? '' : undefined}>
                  <p className="t-label">Your audio stays in this browser. We don't save it.</p>
                  {canHearWords && (
                    <label className="t-label mt-2 flex min-h-11 max-w-[60ch] cursor-pointer items-start gap-3 py-2 font-medium">
                      <input type="checkbox" checked={words} disabled={busy} onChange={(e) => setWords(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-cta" />
                      Also count filler words. Your browser may send audio to its own speech service for this.
                    </label>
                  )}
                </div>
            </div>
          </div>

          <div className="c5 flex flex-col items-center gap-6">
            <div className="relative size-[224px]">
              <svg viewBox="0 0 208 208" className="size-full -rotate-90" aria-hidden="true">
                <circle cx="104" cy="104" r="92" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="10" />
                <circle ref={ring} cx="104" cy="104" r="92" fill="none" stroke="var(--color-accent)" strokeWidth="10" strokeDasharray={RING} />
              </svg>
              <p role="timer" aria-label={`${phase === 'countin' ? count : left} seconds`} className="absolute inset-0 grid place-items-center font-head text-[88px] leading-none text-ink tabular-nums [font-weight:var(--display-weight)] [font-variant-numeric:tabular-nums_lining-nums]">
                <span>{phase === 'countin' ? count : left}</span>
              </p>
            </div>
            <canvas ref={canvas} className="h-24 w-full text-accent" aria-hidden="true" />
            <p className="t-control flex min-h-12 items-center gap-2 text-center">
              {phase === 'recording' && mode === 'mic' && <span className="size-3 rounded-full bg-live ring-2 ring-canvas" aria-hidden="true" />}
              {status}
            </p>
            <p className="sr-only" aria-live="polite">{spokenStatus}</p>
          </div>
        </div>

        {phase === 'done' && reading && (
          <div ref={result} tabIndex={-1} className="mt-12" data-testid="scorecard">
            <Scorecard key={reading.elapsed + trace.join().slice(0, 24)} mode={mode} r={reading} trace={trace} transcript={transcript} topic={topic} onNew={() => { shuffle(); reset() }} />
          </div>
        )}
      </div>

      {page && (
        <div className="wrap mt-24">
          <div className="grid12">
            <h2 className="t-title c4">Five ways we practise</h2>
            <dl className="c8 border-t border-line">
              {formats.map(([name, text]) => (
                <div key={name} className="grid gap-x-6 gap-y-1 border-b border-rule py-4 sm:grid-cols-[160px_1fr]">
                  <dt className="t-card">{name}</dt><dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </section>
  )
}

const structure: Record<Topic['kind'], [string, string][]> = {
  Opinion: [['Said which side I was on', 'Open with your answer: "Yes, and here is why."'], ['Gave one clear reason', 'Pick one reason and stay with it. Thirty seconds is too short for three.'], ['Used a real example', 'Add something that happened to you. People remember it longer than a statistic.']],
  Easy: [['Started with the main point', 'Begin with the interesting bit and skip "So, basically".'], ['Kept to one story', 'Choose one moment. Say where you were and what happened.'], ['Finished on purpose', 'End with a short last line, then stop talking.']],
  Turncoat: [['Argued for', 'Give the first side your best reason, even if you disagree.'], ['Switched clearly', 'Mark the turn out loud: "Now the other side."'], ['Argued against just as hard', 'Answer your own first reason directly.']],
}

function Scorecard({ mode, r, trace, transcript, topic, onNew }: { mode: Mode; r: Reading; trace: number[]; transcript: string | null; topic: Topic; onNew: () => void }) {
  const [caught, setCaught] = useState<string[]>([])
  const [did, setDid] = useState<string[]>([])
  const [felt, setFelt] = useState('')
  const heardWords = transcript ? transcript.split(/\s+/).length : 0
  const exact = transcript && r.spoke >= 5 ? Math.round(heardWords / (r.spoke / 60)) : null
  const wpm = exact ?? r.wpm
  const measured = mode !== 'practice'
  const fillers = transcript ? countFillers(transcript) : null
  const beats = structure[topic.kind]
  const missing = beats.find(([label]) => !did.includes(label))

  const strength = !measured ? `You stayed with it for ${r.elapsed} seconds. That is the hard part.`
    : r.spoke >= r.elapsed * 0.8 ? `You kept going: ${r.spoke} of ${r.elapsed} seconds spent speaking.`
    : `You spoke for ${r.spoke} of ${r.elapsed} seconds and came back after your pauses.`
  const next = !measured ? 'Pause for one full second after your first point.'
    : wpm && wpm > 170 ? 'Slow down for your first sentence. It sets the pace for the rest.'
    : r.longestPause > 2.5 ? `Your longest pause was ${r.longestPause} seconds. Have your last line ready before you start.`
    : r.longestPause < 0.5 ? 'You hardly paused. Try one full second of silence after your main point.'
    : 'Try the same topic again with a stronger opening line.'

  const stat = (label: string, value: string, note: string) => (
    <div className="flex flex-col border-t-2 border-line pt-3">
      <dt className="t-control order-1 text-ink">{label}</dt>
      <dd className="t-num mt-2 order-2">{value}</dd>
      <dd className="t-label order-3 mt-1 font-medium text-mute">{note}</dd>
    </div>
  )

  return (
    <article className="scorecard surface rounded-card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h3 className="t-title">Your notes</h3>
        {mode === 'demo' && <span className="tag">Demo, not your voice</span>}
        {mode === 'practice' && <span className="tag">Practice round, no microphone</span>}
      </div>
      {measured && (
        <svg viewBox={`0 0 ${trace.length * 4} 48`} preserveAspectRatio="none" className="mt-6 h-16 w-full" role="img" aria-label="The shape of the round, from start to finish">
          {trace.map((v, i) => <rect key={i} x={i * 4 + 0.7} y={24 - Math.max(1, v * 23)} width="2.6" height={Math.max(2, v * 46)} fill="var(--color-ink)" />)}
        </svg>
      )}
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {measured ? (
          <>
            {stat('Time speaking', `${r.spoke}s`, `out of ${r.elapsed} seconds`)}
            {wpm ? stat('Pace', `${exact ? '' : '~'}${wpm}`, exact ? `words a minute. ${paceWord(wpm)}` : `words a minute, estimated from rhythm. ${paceWord(wpm)}`) : stat('Pace', 'Too short', 'Speak a little longer for an estimate')}
            {stat('Longest pause', `${r.longestPause}s`, r.longestPause > 2.5 ? 'Longer than most listeners expect' : 'A comfortable length')}
            {stat('Volume', r.steady, r.steady === 'Up and down' ? 'Some parts may be hard to hear' : 'Easy to follow')}
          </>
        ) : stat('Time completed', `${r.elapsed}s`, 'from the timer')}
      </dl>

      <div className="mt-12 grid gap-x-12 gap-y-8 lg:grid-cols-2">
        <section aria-labelledby="fil">
          <h4 id="fil" className="t-card">Filler words</h4>
          {mode === 'demo' ? <p className="mt-2">Sample result: "basically" twice and "like" once. A silent pause works better than both.</p>
            : fillers ? <p className="mt-2">{fillers.length ? `We heard ${fillers.map((f) => `"${f.word}" ${f.n === 1 ? 'once' : `${f.n} times`}`).join(', ')}. Try a silent pause instead.` : 'None of the usual ones came through. Browsers often miss "um" and "uh", so trust your own ear too.'}</p>
            : (
              <>
                <p className="mt-2">Which did you catch yourself saying?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {['um', ...FILLERS].map((f) => <Pill key={f} on={caught.includes(f)} onClick={() => setCaught(toggle(caught, f))}>{f}</Pill>)}
                </div>
                <p className="mt-3 min-h-[3.4em]" aria-live="polite">{caught.length ? `Next round, watch only for "${caught[0]}". When it comes, close your mouth and pause.` : ''}</p>
              </>
            )}
          {mode === 'practice' && (
            <div className="mt-6">
              <h4 className="t-card">Pace</h4>
              <p className="mt-2">How did it feel?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Rushed', 'Comfortable', 'Slow'].map((f) => <Pill key={f} on={felt === f} onClick={() => setFelt(f)}>{f}</Pill>)}
              </div>
              <p className="mt-3 min-h-[5em] sm:min-h-[3.4em]" aria-live="polite">{felt === 'Rushed' ? 'Breathe out before your first word, then start slower than feels natural.' : felt === 'Slow' ? 'Slow is fine. Keep the pauses and lift your last line.' : felt === 'Comfortable' ? 'Good. Remember that speed for a real audience.' : ''}</p>
            </div>
          )}
        </section>
        <section aria-labelledby="str">
          <h4 id="str" className="t-card">Structure</h4>
          <p className="mt-2">Tick what you did.</p>
          <ul className="mt-3 border-t border-rule">
            {beats.map(([label]) => (
              <li key={label} className="border-b border-rule">
                <label className="t-control flex min-h-12 cursor-pointer items-center gap-3">
                  <input type="checkbox" className="size-5 accent-cta" checked={did.includes(label)} onChange={() => setDid(toggle(did, label))} />{label}
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 min-h-[5em] sm:min-h-[3.4em]" aria-live="polite">{missing ? missing[1] : 'All three in 30 seconds. Try it with a harder topic.'}</p>
        </section>
      </div>

      <div className="mt-12 grid gap-6 border-t-2 border-line pt-6 lg:grid-cols-2 lg:gap-12">
        <p className="t-lead flex gap-3"><Check size={24} aria-hidden="true" className="mt-1 shrink-0" />{mode === 'demo' ? 'In a real round, this line says what went well.' : strength}</p>
        <p className="t-lead flex gap-3"><RotateCcw size={24} aria-hidden="true" className="mt-1 shrink-0" />{mode === 'demo' ? 'This one gives you a single thing to try next.' : next}</p>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="btn btn-primary" onClick={onNew}>Try another topic</button>
        <ButtonLink to="/community#matcher" variant="ghost">Find my circle</ButtonLink>
      </div>
    </article>
  )
}
