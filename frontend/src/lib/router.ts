// A tiny hash router: the place in the app is in the URL hash, so the
// browser's back button and a page refresh keep working.
import { useEffect, useState } from 'react'

export function useRoute(): string[] {
  const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean)
  const [parts, setParts] = useState(read)
  useEffect(() => {
    const on = () => {
      setParts(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return parts
}

export function go(path: string) {
  location.hash = '#/' + path.replace(/^\//, '')
}
