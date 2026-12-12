// A tiny hash router: the place in the app is in the URL hash, so the
// browser's back button and a page refresh keep working.
//
// go() changes the hash with history.pushState, not with location.hash.
// Setting location.hash is a navigation for the browser, and an iPhone
// (seen with the app on the home screen, plain http) answers it by loading
// the whole page again a moment later: every tap showed the new page, an
// empty page and the new page once more. pushState is not a navigation.
import { useEffect, useState } from 'react'

const ROUTE = 'route' // go() tells useRoute itself: pushState fires no event

const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean)

export function useRoute(): string[] {
  const [parts, setParts] = useState(read)
  useEffect(() => {
    const on = () => setParts((old) => {
      const next = read()
      return next.join('/') === old.join('/') ? old : next
    })
    // popstate: back and forward; hashchange: a hash typed in the address bar.
    const events = [ROUTE, 'popstate', 'hashchange']
    events.forEach((e) => window.addEventListener(e, on))
    return () => events.forEach((e) => window.removeEventListener(e, on))
  }, [])
  return parts
}

export function go(path: string) {
  const hash = '#/' + path.replace(/^\//, '')
  if (hash === (location.hash || '#/')) return
  history.pushState(null, '', hash)
  window.dispatchEvent(new Event(ROUTE))
}
