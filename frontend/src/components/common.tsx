// Shared building blocks: the sky, the top bar, stars, the number pad and
// the dot groups that explain a times sum.
import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import type { UnicornDef } from '../lib/api'
import { setSoundOn, sfx, soundOn } from '../lib/sound'
import { Unicorn } from './Unicorn'

export const CatalogContext = createContext<UnicornDef[]>([])

export function useUnicorn(key: string | undefined): UnicornDef | undefined {
  const list = useContext(CatalogContext)
  return list.find((u) => u.key === key) ?? list[0]
}

export function Avatar({ k, size = 64, locked }: { k?: string; size?: number; locked?: boolean }) {
  const u = useUnicorn(k)
  return <Unicorn u={u} size={size} locked={locked} />
}

export function Sky() {
  return (
    <div className="sky" aria-hidden>
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="cloud c3" />
      <div className="cloud c4" />
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} className="twinkle" style={{ left: `${(i * 61) % 100}%`, top: `${(i * 37) % 70}%`, animationDelay: `${(i % 5) * 0.7}s` }}>
          ✦
        </span>
      ))}
      <div className="rainbow-arc" />
    </div>
  )
}

export function SoundButton() {
  const [on, setOn] = useState(soundOn())
  return (
    <button
      className="icon-btn"
      title={on ? 'Geluid uit' : 'Geluid aan'}
      onClick={() => {
        setSoundOn(!on)
        setOn(!on)
        if (!on) setTimeout(() => sfx.correct(), 30)
      }}
    >
      {on ? (
        <svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      )}
    </button>
  )
}

export function TopBar({ back, title, right }: { back?: () => void; title?: ReactNode; right?: ReactNode }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        {back && (
          <button className="icon-btn back" onClick={back} title="Terug">
            <svg viewBox="0 0 24 24" width="28" height="28"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
        {title && <div className="topbar-title">{title}</div>}
      </div>
      <div className="topbar-right">
        {right}
        <SoundButton />
      </div>
    </header>
  )
}

export function StarIcon({ size = 28, filled = true, className }: { size?: number; filled?: boolean; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"
        fill={filled ? 'url(#stargrad)' : '#e9e2f5'}
        stroke={filled ? '#f0a500' : '#d3c8e6'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// SuperStar is the fourth star of a perfect round: gold with a rim in the
// colours of the rainbow, rays behind it and two glints.
export function SuperStar({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg className={`superstar ${className ?? ''}`} width={size} height={size} viewBox="-16 -16 32 32" aria-hidden>
      <circle r="13" fill="url(#superglow)" />
      <g className="ss-rays">
        {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M-1.700 -10 L0 -15.500 L1.700 -10Z" fill="#ffc21f" />)}
      </g>
      <path d="M0 -9.500 L2.900 -3.500 L9.500 -2.700 L4.600 1.800 L5.900 8.300 L0 5 L-5.900 8.300 L-4.600 1.800 L-9.500 -2.700 L-2.900 -3.500Z"
        fill="url(#supergrad)" stroke="url(#superrim)" strokeWidth="1.500" strokeLinejoin="round" />
      <path d="M-4.300 -1.600 L-1.900 -2.300 L0 -6.300" stroke="#fff" strokeWidth="1.100" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
      <path className="ss-glint" d="M8 -11.500 l.9 2.100 l2.100 .9 l-2.100 .9 l-.9 2.100 l-.9 -2.100 l-2.100 -.9 l2.100 -.9z" fill="#fff" />
      <path className="ss-glint b" d="M-9.500 4.500 l.7 1.600 l1.600 .7 l-1.600 .7 l-.7 1.600 l-.7 -1.600 l-1.600 -.7 l1.600 -.7z" fill="#fff" />
    </svg>
  )
}

export function StarDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <linearGradient id="stargrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff09a" />
          <stop offset="1" stopColor="#ffbf1f" />
        </linearGradient>
        <linearGradient id="supergrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbd6" />
          <stop offset=".5" stopColor="#ffd21f" />
          <stop offset="1" stopColor="#ff9a00" />
        </linearGradient>
        <linearGradient id="superrim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5fa8" />
          <stop offset=".5" stopColor="#a77bff" />
          <stop offset="1" stopColor="#3fa8ff" />
        </linearGradient>
        <radialGradient id="superglow">
          <stop offset=".3" stopColor="#fff3a0" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff3a0" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

export function StarCount({ n }: { n: number }) {
  return (
    <span className="star-count">
      <StarIcon size={24} /> {n}
    </span>
  )
}

// NumPad is the on-screen keypad. With noOk there is no OK key (the answer
// is judged as soon as it has enough digits) and the last row is: empty, 0, delete.
export function NumPad({ onKey, disabled, noOk }: { onKey: (k: string) => void; disabled?: boolean; noOk?: boolean }) {
  const keys = noOk ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']
  return (
    <div className="numpad">
      {keys.map((k) => k === '' ? <div key="empty" /> : (
        <button
          key={k}
          className={`numkey ${k === 'ok' ? 'ok' : k === 'del' ? 'del' : ''}`}
          disabled={disabled}
          onClick={() => onKey(k)}
        >
          {k === 'del' ? (
            <svg viewBox="0 0 24 24" width="30" height="30"><path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="M12 9l5 6M17 9l-5 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          ) : k === 'ok' ? (
            'OK'
          ) : (
            k
          )}
        </button>
      ))}
    </div>
  )
}

// MissingDigit: under a sum when OK was given while a digit is missing
// (missesDigit). It floats, so the number pad does not move under a finger.
export const MissingDigit = () => <div className="missing-digit">Er mist nog een cijfer!</div>

const DOT_COLORS = ['#ff6fae', '#9b6bff', '#57b8ff', '#4fd8a8', '#ffb020', '#ff7a59', '#c86bff', '#36c2c2', '#ff8fc7', '#7d8bff']

// DotGroups shows a × t as a groups of t: "3 × 7" is three groups of seven.
export function DotGroups({ a, t }: { a: number; t: number }) {
  return (
    <div className="dotgroups">
      {Array.from({ length: a }, (_, g) => (
        <div className="dotgroup" key={g} style={{ animationDelay: `${g * 0.08}s` }}>
          {Array.from({ length: t }, (_, i) => (
            <span key={i} className="dot" style={{ background: DOT_COLORS[g % DOT_COLORS.length] }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onClose])
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

// A page that waits for its data says so with useWaiting (or by drawing
// <Loading />, which calls it). After a tap the app keeps the page it was
// on in view until the next page stops waiting, so no empty page shows in
// between (see Pages in App.tsx).
export type Hold = { enter: () => void; leave: () => void }
export const HoldContext = createContext<Hold | null>(null)

export function useWaiting(on = true) {
  const hold = useContext(HoldContext)
  useLayoutEffect(() => {
    if (!on || !hold) return
    hold.enter()
    return hold.leave
  }, [on, hold])
}

// Waiting draws nothing; it only keeps the page back.
export function Waiting() {
  useWaiting()
  return null
}

export function Loading() {
  useWaiting()
  return (
    <div className="loading">
      <Unicorn size={90} className="bob" />
      <div>Even laden...</div>
    </div>
  )
}

export function formatDate(s: string): string {
  const d = new Date(s.replace(' ', 'T'))
  if (isNaN(d.getTime())) return s
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
}
