export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

export const WHATSAPP_COMMUNITY = 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0'
export const LINKEDIN = 'https://www.linkedin.com/company/interactup/'
export const INSTAGRAM = 'https://www.instagram.com/interactup/'
export const whatsapp = (text: string) => `https://wa.me/918383848516?text=${encodeURIComponent(text)}`

/** Days since 1970 in India Standard Time, so "today" matches the community's day. */
export const dayNumberIST = () => Math.floor((Date.now() + 5.5 * 3600_000) / 86_400_000)
/** 0 = Monday … 6 = Sunday, in India Standard Time. */
export const weekdayIST = () => (dayNumberIST() + 3) % 7

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    ;(document.querySelector('dialog[open]') ?? document.body).append(el)
    el.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    el.remove()
    return ok
  }
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
