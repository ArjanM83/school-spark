// TEMPORARY, to find a flash that only shows on a phone: what the browser
// sees and does goes to the server's log (POST api/debug). Remove this file,
// its calls (dbg) and the endpoint when the flash is found.
const id = Math.random().toString(36).slice(2, 6) // this load of the page
const buf: string[] = []

export function dbg(msg: string) {
  buf.push(`${id} ${Math.round(performance.now())} ${msg}`)
}

function flush() {
  if (buf.length === 0) return
  const body = buf.splice(0).join('\n')
  fetch('api/debug', { method: 'POST', body, keepalive: true }).catch(() => {})
}

const cls = (t: EventTarget | null) => {
  const e = t as Element | null
  if (!e || !e.tagName) return ''
  const c = (e.className as unknown as { baseVal?: string })?.baseVal ?? String(e.className ?? '')
  return `${e.tagName.toLowerCase()}.${c.split(' ')[0]}`
}

export function startDebug() {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  let boots = 0
  try {
    boots = Number(sessionStorage.getItem('am-dbg-boots') || '0') + 1
    sessionStorage.setItem('am-dbg-boots', String(boots))
  } catch { /* no storage */ }
  const vv = window.visualViewport
  dbg(`BOOT nr=${boots} nav=${nav?.type} hash=${location.hash} inner=${innerWidth}x${innerHeight} vv=${Math.round(vv?.height ?? 0)} dpr=${devicePixelRatio} standalone=${(navigator as unknown as { standalone?: boolean }).standalone} sound=${localStorage.getItem('am-basisschool-sound')} motion=${matchMedia('(prefers-reduced-motion: reduce)').matches}`)
  dbg(`UA ${navigator.userAgent}`)
  const on = (target: EventTarget, name: string, text: (e: Event) => string = () => '') =>
    target.addEventListener(name, (e) => dbg(`event ${name} ${text(e)}`), true)
  on(window, 'hashchange', () => location.hash)
  on(window, 'popstate')
  on(window, 'route', () => location.hash)
  on(window, 'pageshow', (e) => `persisted=${(e as PageTransitionEvent).persisted}`)
  on(window, 'pagehide', (e) => `persisted=${(e as PageTransitionEvent).persisted}`)
  on(document, 'visibilitychange', () => document.visibilityState)
  on(window, 'resize', () => `${innerWidth}x${innerHeight}`)
  on(window, 'error', (e) => String((e as ErrorEvent).message))
  on(window, 'unhandledrejection', (e) => String((e as PromiseRejectionEvent).reason))
  on(window, 'touchstart', (e) => cls(e.target))
  on(window, 'touchend', (e) => cls(e.target))
  on(window, 'click', (e) => cls(e.target))
  on(window, 'auth-lost')
  if (vv) {
    vv.addEventListener('resize', () => dbg(`vv resize h=${Math.round(vv.height)} top=${Math.round(vv.offsetTop)} scale=${vv.scale}`))
  }
  window.addEventListener('pagehide', flush)
  window.setInterval(flush, 400)

  // Every frame: what is in view, and frames that came late.
  let last = ''
  let prev = performance.now()
  const tick = (now: number) => {
    if (now - prev > 120) dbg(`gap ${Math.round(now - prev)} ms without a frame`)
    prev = now
    const m = document.querySelector('main')
    if (m) {
      const layers = Array.from(m.children).map((c) => `${(c as HTMLElement).style.display === 'none' ? 'hidden' : 'shown'}:${(c as HTMLElement).offsetHeight}`).join(',')
      const s = `scroll=${Math.round(scrollY)} doc=${document.documentElement.scrollHeight} layers=[${layers}] len=${(m as HTMLElement).innerText.replace(/\s+/g, '').length} ${(m as HTMLElement).innerText.replace(/\s+/g, ' ').slice(0, 20)}`
      if (s !== last) {
        dbg(`frame ${s}`)
        last = s
      }
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
