import { useSyncExternalStore } from 'react'

export type ThemeId = 'midnight' | 'paper' | 'zine' | 'commons' | 'civic'
export type Swatch = { name: string; hex: string; use: string }
export type Theme = { id: ThemeId; name: string; note: string; head: string; body: string; fonts: string[]; swatches: Swatch[] }

/** Names and brand kit values. The working tokens are in colors.css and shape.css. */
export const themes: Theme[] = [
  { id: 'midnight', name: 'Midnight Stage', note: 'Dark, editorial', head: 'Plus Jakarta Sans', body: 'Inter', fonts: ['800 1em "Plus Jakarta Sans Variable"', '400 1em "Inter Variable"'],
    swatches: [{ name: 'House Black', hex: '#09090B', use: 'Backgrounds' }, { name: 'Stage Grey', hex: '#141418', use: 'Cards' }, { name: 'Spotlight', hex: '#FAFAFA', use: 'Text' }, { name: 'Solar Amber', hex: '#F59E0B', use: 'Buttons and links' }, { name: 'Live Sky', hex: '#38BDF8', use: 'Recording and progress' }] },
  { id: 'paper', name: 'Campus Paper', note: 'Warm, magazine', head: 'Fraunces', body: 'Plus Jakarta Sans', fonts: ['800 1em "Fraunces Variable"', '400 1em "Plus Jakarta Sans Variable"'],
    swatches: [{ name: 'Warm Paper', hex: '#FAF7F2', use: 'Backgrounds' }, { name: 'White', hex: '#FFFFFF', use: 'Cards' }, { name: 'Ink', hex: '#18181B', use: 'Text' }, { name: 'Terracotta', hex: '#EA580C', use: 'Buttons' }, { name: 'Verified Green', hex: '#16A34A', use: 'Progress and badges' }] },
  { id: 'zine', name: 'Youth Zine', note: 'Loud, posters', head: 'Space Grotesk', body: 'DM Sans', fonts: ['700 1em "Space Grotesk Variable"', '400 1em "DM Sans Variable"'],
    swatches: [{ name: 'Cream', hex: '#FFFDF5', use: 'Backgrounds' }, { name: 'Black', hex: '#111111', use: 'Text, borders, shadows' }, { name: 'Hot Orange', hex: '#FF4D00', use: 'Buttons' }, { name: 'Highlighter', hex: '#FFE600', use: 'Tags and progress' }, { name: 'Link Blue', hex: '#2563EB', use: 'Links' }] },
  { id: 'commons', name: 'Electric Commons', note: 'Clean, social app', head: 'Bricolage Grotesque', body: 'Inter', fonts: ['700 1em "Bricolage Grotesque Variable"', '400 1em "Inter Variable"'],
    swatches: [{ name: 'Slate Mist', hex: '#F8FAFC', use: 'Backgrounds' }, { name: 'White', hex: '#FFFFFF', use: 'Cards' }, { name: 'Deep Slate', hex: '#0F172A', use: 'Text' }, { name: 'Indigo', hex: '#4F46E5', use: 'Buttons and links' }, { name: 'Streak Green', hex: '#10B981', use: 'Progress' }] },
  { id: 'civic', name: 'Civic Prestige', note: 'Formal, partners', head: 'Newsreader', body: 'DM Sans', fonts: ['500 1em "Newsreader Variable"', '400 1em "DM Sans Variable"'],
    swatches: [{ name: 'Mist', hex: '#F4F6F4', use: 'Backgrounds' }, { name: 'Deep Forest', hex: '#0D2818', use: 'Headlines and bands' }, { name: 'White', hex: '#FFFFFF', use: 'Cards' }, { name: 'Warm Gold', hex: '#D97706', use: 'Buttons and progress' }, { name: 'Slate', hex: '#334155', use: 'Body text' }] },
]

const root = document.documentElement
const listeners = new Set<() => void>()
const current = () => (themes.find((t) => t.id === root.dataset.theme) ?? themes[0]).id
let wanted: ThemeId = current()

/** Only colours, type and layout change. React state is untouched, so timers and forms carry on. */
export async function setTheme(id: ThemeId) {
  wanted = id
  const t = themes.find((x) => x.id === id)!
  // Give the new fonts a moment, so the page changes once and not twice.
  await Promise.race([Promise.all(t.fonts.map((f) => document.fonts.load(f))).catch(() => {}), new Promise((r) => setTimeout(r, 600))])
  if (wanted !== id) return
  root.dataset.theme = id
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.swatches[0].hex)
  try { localStorage.setItem('interactup:theme', id) } catch { /* storage blocked: lasts for this visit */ }
  listeners.forEach((l) => l())
}

export const useTheme = () => {
  const id = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, current)
  return themes.find((t) => t.id === id)!
}
