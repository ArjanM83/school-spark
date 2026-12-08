// Small coloured icons, drawn in SVG so they look the same on every
// computer (emoji differ per system and are missing on some).

type P = { size?: number }

export function Trophy({ size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#ffc83d" stroke="#e0a100" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10" fill="none" stroke="#e0a100" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10.5 13h3v3.5h-3z" fill="#ffc83d" stroke="#e0a100" strokeWidth="1.2" />
      <path d="M8 21v-2.5c0-.8.7-1.5 1.5-1.5h5c.8 0 1.5.7 1.5 1.5V21z" fill="#9b6bff" />
      <path d="M12 4.8l.8 1.6 1.7.2-1.3 1.2.4 1.7-1.6-.9-1.6.9.4-1.7-1.3-1.2 1.7-.2z" fill="#fff" />
    </svg>
  )
}

export function MapIcon({ size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#fff" stroke="#9b6bff" strokeWidth="1.6" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={5.5 + c * 4.6} y={5.5 + r * 4.6} width="3.6" height="3.6" rx="1"
            fill={['#4fd8a8', '#ffd45c', '#ff8fb1', '#4fd8a8', '#4fd8a8', '#ffc27a', '#ffd45c', '#4fd8a8', '#4fd8a8'][r * 3 + c]} />
        )),
      )}
    </svg>
  )
}

export function Gear({ size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2.5l1.6 2.3 2.7-.6.6 2.7 2.4 1.4-1.2 2.5 1.2 2.5-2.4 1.4-.6 2.7-2.7-.6L12 19.1l-1.6-2.3-2.7.6-.6-2.7-2.4-1.4L5.9 10.8 4.7 8.3l2.4-1.4.6-2.7 2.7.6z" fill="#c9bde0" transform="translate(0 1.2)" />
      <circle cx="12" cy="12" r="3.3" fill="#fff" />
    </svg>
  )
}

export function Rainbow({ size = 24 }: P) {
  const c = ['#ff5f7e', '#ffa53b', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff']
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 24 14" aria-hidden>
      {c.map((col, i) => (
        <path key={col} d={`M${1 + i * 1.2} 13 A${11 - i * 1.2} ${11 - i * 1.2} 0 0 1 ${23 - i * 1.2} 13`} stroke={col} strokeWidth="1.3" fill="none" />
      ))}
    </svg>
  )
}

export function Clock({ size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="13" r="8.5" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8.5V13l3 2" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M10 2.5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Lock({ size = 24 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="3" fill="#9b6bff" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#9b6bff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.8" fill="#fff" />
    </svg>
  )
}

export function Gift({ size = 24 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <rect x="3" y="9" width="18" height="12" rx="2.5" fill="#ff6fae" />
      <rect x="2" y="7" width="20" height="4.5" rx="1.8" fill="#ff8fc7" />
      <rect x="10.6" y="7" width="2.8" height="14" fill="#ffd45c" />
      <path d="M12 7c-1.5-3.5-6-4.5-6-1.5C6 7 9.5 7 12 7zm0 0c1.5-3.5 6-4.5 6-1.5C18 7 14.5 7 12 7z" fill="#ffd45c" stroke="#f0a500" strokeWidth="1" />
    </svg>
  )
}

export function Eye({ size = 24 }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="#e9ddff" stroke="#9b6bff" strokeWidth="2" />
      <circle cx="12" cy="12" r="3.6" fill="#9b6bff" />
    </svg>
  )
}

// Medal: the stamp of a tafeldiploma. With off it is grey (not earned yet).
export function Medal({ size = 24, off }: P & { off?: boolean }) {
  const c = off ? ['#d9cfe9', '#c9bde0', '#efe9f7', '#c9bde0'] : ['#ff8fc7', '#9b6bff', '#ffd45c', '#f0a500']
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M7 2h4l2 7H9z" fill={c[0]} />
      <path d="M17 2h-4l-2 7h4z" fill={c[1]} />
      <circle cx="12" cy="15" r="7" fill={c[2]} stroke={c[3]} strokeWidth="1.4" />
      <path d="M12 10.6l1.3 2.7 3 .4-2.2 2 .6 3L12 17.2l-2.7 1.5.6-3-2.2-2 3-.4z" fill="#fff" />
    </svg>
  )
}

// Bolt: the stamp of a sneldiploma.
export function Bolt({ size = 24, off }: P & { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <circle cx="12" cy="12" r="10.5" fill={off ? '#efe9f7' : '#57b8ff'} stroke={off ? '#c9bde0' : '#2f95e0'} strokeWidth="1.4" />
      <path d="M13.2 4.5L7 13.2h4.2l-1 6.3 6.8-9.2h-4.4z" fill={off ? '#c9bde0' : '#ffe14d'} stroke={off ? '#c9bde0' : '#f0a500'} strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}
