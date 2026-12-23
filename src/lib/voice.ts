/** Everything the booth reports is worked out here, from sound levels sampled in the browser. */

export const SAMPLE_MS = 40
export const ROUND_S = 30

export type Reading = {
  elapsed: number
  spoke: number
  longestPause: number
  wpm: number | null
  steady: 'Even' | 'Varied' | 'Up and down'
}

/** Speech-shaped levels for the demo and for practising without a microphone. */
export function sampleLevel(ms: number) {
  const s = ms / 1000
  if (s % 7.3 > 6.5 || (s > 13 && s < 14.6)) return 0.015
  const syllable = Math.abs(Math.sin(s * 11.4 + Math.sin(s * 1.7) * 1.4))
  const phrase = 0.55 + 0.45 * Math.abs(Math.sin(s * 0.9))
  return 0.07 + 0.72 * syllable * phrase
}

export function analyse(levels: number[], elapsedMs: number): Reading {
  const elapsed = Math.round(elapsedMs / 1000)
  const step = levels.length ? elapsedMs / levels.length : SAMPLE_MS
  const sorted = [...levels].sort((a, b) => a - b)
  const floor = sorted[Math.floor(sorted.length * 0.1)] ?? 0
  const threshold = Math.min(0.16, Math.max(0.05, floor * 2.5))

  let voiced = 0
  let gap = 0
  let longest = 0
  let started = false
  for (const l of levels) {
    if (l >= threshold) {
      if (started) {
        // Short gaps between words count as speaking. Longer ones are pauses.
        if (gap * step < 350) voiced += gap
        else longest = Math.max(longest, gap * step)
      }
      started = true
      voiced++
      gap = 0
    } else if (started) gap++
  }

  // Loud peaks sit close to syllables. English averages about 1.5 syllables a word.
  let peaks = 0
  let last = -9
  for (let i = 1; i < levels.length - 1; i++) {
    if (levels[i] > threshold * 1.2 && levels[i] >= levels[i - 1] && levels[i] > levels[i + 1] && i - last >= 3) { peaks++; last = i }
  }
  const spokeMs = voiced * step
  const loud = levels.filter((l) => l >= threshold)
  const mean = loud.reduce((a, b) => a + b, 0) / (loud.length || 1)
  const spread = Math.sqrt(loud.reduce((a, b) => a + (b - mean) ** 2, 0) / (loud.length || 1)) / (mean || 1)
  return {
    elapsed,
    spoke: Math.min(elapsed, Math.round(spokeMs / 1000)),
    longestPause: Math.round(longest / 100) / 10,
    wpm: spokeMs > 4000 ? Math.round((peaks / 1.5 / (spokeMs / 60000)) / 5) * 5 : null,
    steady: spread < 0.4 ? 'Even' : spread < 0.65 ? 'Varied' : 'Up and down',
  }
}

export const paceWord = (wpm: number) => (wpm < 110 ? 'Unhurried' : wpm <= 170 ? 'Conversational' : 'Quick')

export const FILLERS = ['like', 'basically', 'actually', 'you know', 'so yeah', 'I mean']
export function countFillers(text: string) {
  const clean = ` ${text.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ')} `
  return FILLERS.map((word) => ({ word, n: clean.split(` ${word.toLowerCase()} `).length - 1 })).filter((f) => f.n > 0)
}

/* The speech recognition API is not in TypeScript's DOM types. */
type SpeechResult = { isFinal: boolean; 0: { transcript: string } }
export type Recogniser = {
  lang: string; continuous: boolean; interimResults: boolean
  onresult: ((e: { resultIndex: number; results: ArrayLike<SpeechResult> }) => void) | null
  onerror: (() => void) | null
  start(): void; stop(): void; abort(): void
}
export function getRecogniser(): (new () => Recogniser) | undefined {
  const w = window as unknown as Record<string, (new () => Recogniser) | undefined>
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}
