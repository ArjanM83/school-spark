// A unicorn head drawn in SVG from the colours in the catalogue
// (internal/game Unicorns). locked draws a grey silhouette. The superspeciale
// unicorns add a glow (aura), twinkling stars (sparkle) and a rainbow horn
// and wings (rainbow); a locked one keeps a faint golden glow as a teaser.
import { useId } from 'react'
import type { UnicornDef } from '../lib/api'

type Props = { u?: UnicornDef; size?: number; locked?: boolean; className?: string; title?: string }

const FALLBACK: UnicornDef = {
  key: 'sterretje', name: 'Sterretje', need: 0, body: '#fff7fb', snout: '#ffe3ef',
  mane: ['#ff8fc7', '#c08bff', '#7cc8ff'], horn: '#ffd45c', accessory: 'star', wings: false,
}

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#', '').padEnd(6, 'f').slice(0, 6), 16)
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)))
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255)
  return `rgb(${r},${g},${b})`
}

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 ? r * 0.45 : r
    const a = (i * Math.PI) / 5 - Math.PI / 2
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`
  }).join(' ')
  return <polygon points={pts} fill={fill} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
}

function isDark(hex: string): boolean {
  const n = parseInt(hex.replace('#', '').padEnd(6, 'f').slice(0, 6), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 90
}

const SPARKLES = [
  { x: 28, y: 26, r: 8, d: 0 },
  { x: 174, y: 22, r: 7, d: 0.7 },
  { x: 16, y: 176, r: 6, d: 1.3 },
  { x: 184, y: 168, r: 8, d: 0.4 },
  { x: 178, y: 104, r: 5, d: 1.8 },
  { x: 24, y: 104, r: 5, d: 1.1 },
]

const still = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function Unicorn({ u = FALLBACK, size = 120, locked = false, className, title }: Props) {
  const id = useId().replace(/:/g, '')
  const grey = '#d9d2e6'
  const body = locked ? grey : u.body
  const snout = locked ? '#cfc6de' : u.snout
  const mane = locked ? ['#c4bad6', '#b8acce', '#cbc2dc'] : u.mane
  const m = (i: number) => mane[i % mane.length]
  const line = locked ? '#b0a6c4' : shade(u.body, -0.32)
  const dark = !locked && isDark(u.body)
  const rainbow = !locked && !!u.rainbow
  const stops = (cs: string[], light = 0) => cs.map((c, i) => (
    <stop key={i} offset={cs.length > 1 ? i / (cs.length - 1) : 0} stopColor={light ? shade(c, light) : c} />
  ))
  const eye = locked ? '#a79cbc' : dark ? '#fff7d6' : '#3b2a4a'
  const hornTop = locked ? '#e6e0ef' : '#fffbe6'
  return (
    <svg className={className} width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label={title ?? u.name}>
      <defs>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1">
          {rainbow ? stops([hornTop, ...mane]) : (
            <>
              <stop offset="0" stopColor={hornTop} />
              <stop offset="1" stopColor={locked ? grey : u.horn} />
            </>
          )}
        </linearGradient>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
          {stops(mane, 0.12)}
        </linearGradient>
        {(u.aura || (locked && u.special)) && (
          <radialGradient id={`a${id}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.35" stopColor={locked ? '#ffe9a8' : u.aura} stopOpacity={locked ? 0.5 : 0.95} />
            <stop offset="1" stopColor={locked ? '#ffe9a8' : u.aura} stopOpacity={0} />
          </radialGradient>
        )}
        <radialGradient id={`f${id}`} cx="0.45" cy="0.35" r="0.75">
          <stop offset="0" stopColor={locked ? '#e4def0' : shade(body, 0.04)} />
          <stop offset="1" stopColor={locked ? grey : shade(body, -0.06)} />
        </radialGradient>
      </defs>

      {(u.aura || (locked && u.special)) && <circle cx="100" cy="112" r="104" fill={`url(#a${id})`} />}

      {u.wings && (
        <g fill={locked ? '#e4def0' : rainbow ? `url(#w${id})` : '#ffffff'} stroke={locked ? '#c4bad6' : m(1)} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
          <path d="M64 116 C46 72 20 46 4 46 C10 58 8 66 2 74 C14 80 14 88 8 96 C20 100 22 108 18 118 C32 120 40 126 40 136 C50 130 58 124 64 120 Z" />
          <path d="M 136 116 C 154 72 180 46 196 46 C 190 58 192 66 198 74 C 186 80 186 88 192 96 C 180 100 178 108 182 118 C 168 120 160 126 160 136 C 150 130 142 124 136 120 Z" />
        </g>
      )}

      {/* mane behind the head */}
      <g>
        <circle cx="54" cy="104" r="21" fill={m(0)} />
        <circle cx="45" cy="131" r="19" fill={m(1)} />
        <circle cx="50" cy="158" r="16" fill={m(2)} />
        <circle cx="62" cy="180" r="12" fill={m(0)} />
        <circle cx="146" cy="104" r="21" fill={m(2)} />
        <circle cx="155" cy="131" r="19" fill={m(0)} />
        <circle cx="150" cy="158" r="16" fill={m(1)} />
        <circle cx="138" cy="180" r="12" fill={m(2)} />
      </g>

      {/* ears */}
      <path d="M60 86 Q44 40 72 54 Q84 64 82 86 Z" fill={body} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M140 86 Q156 40 128 54 Q116 64 118 86 Z" fill={body} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M64 78 Q56 54 72 62 Q78 68 77 80 Z" fill={locked ? '#cfc6de' : '#ffc2dc'} />
      <path d="M136 78 Q144 54 128 62 Q122 68 123 80 Z" fill={locked ? '#cfc6de' : '#ffc2dc'} />

      {/* head */}
      <ellipse cx="100" cy="124" rx="57" ry="55" fill={`url(#f${id})`} stroke={line} strokeWidth={2.5} />
      <ellipse cx="100" cy="156" rx="39" ry="27" fill={snout} />
      <ellipse cx="88" cy="153" rx="4.5" ry="3.2" fill={line} opacity={0.55} />
      <ellipse cx="112" cy="153" rx="4.5" ry="3.2" fill={line} opacity={0.55} />
      <path d="M89 165 Q100 174 111 165" stroke={locked ? '#b0a6c4' : '#c45a8a'} strokeWidth={3.5} fill="none" strokeLinecap="round" />

      {/* eyes */}
      {locked ? (
        <text x="100" y="138" textAnchor="middle" fontSize="44" fontWeight="700" fill="#a79cbc" fontFamily="inherit">?</text>
      ) : (
        <g>
          <ellipse cx="79" cy="120" rx="10.5" ry="12.5" fill={eye} />
          <ellipse cx="121" cy="120" rx="10.5" ry="12.5" fill={eye} />
          <circle cx="82.5" cy="114.5" r="4.2" fill={dark ? '#2e2a5a' : '#fff'} />
          <circle cx="124.5" cy="114.5" r="4.2" fill={dark ? '#2e2a5a' : '#fff'} />
          <circle cx="76" cy="125" r="2" fill={dark ? '#2e2a5a' : '#fff'} />
          <circle cx="118" cy="125" r="2" fill={dark ? '#2e2a5a' : '#fff'} />
          <path d="M69 112 L62 107 M71 108 L66 101 M131 112 L138 107 M129 108 L134 101" stroke={eye} strokeWidth={2.6} strokeLinecap="round" />
          <ellipse cx="65" cy="141" rx="9.5" ry="5.5" fill="#ff8fbf" opacity={0.5} />
          {u.accessory === 'heart' ? (
            <path d="M135 136 c-3 -6 -12 -4 -10 3 c1 4 6 7 10 10 c4 -3 9 -6 10 -10 c2 -7 -7 -9 -10 -3 z" fill="#ff5f8f" />
          ) : (
            <ellipse cx="135" cy="141" rx="9.5" ry="5.5" fill="#ff8fbf" opacity={0.5} />
          )}
        </g>
      )}

      {/* horn */}
      <path d="M100 6 L116 70 Q100 77 84 70 Z" fill={`url(#h${id})`} stroke={locked ? '#c4bad6' : shade(locked ? grey : u.horn, -0.25)} strokeWidth={2} strokeLinejoin="round" />
      <path d="M90 56 Q101 61 112 53 M93 42 Q101 46 109 40 M96 28 Q101 31 106 27" stroke={locked ? '#c4bad6' : shade(u.horn, -0.2)} strokeWidth={2.4} fill="none" strokeLinecap="round" />

      {/* forelock */}
      <circle cx="80" cy="79" r="16" fill={m(0)} />
      <circle cx="96" cy="73" r="14" fill={m(1)} />
      <circle cx="113" cy="77" r="15" fill={m(2)} />
      <circle cx="127" cy="87" r="11" fill={m(0)} />
      <circle cx="68" cy="90" r="10" fill={m(2)} />

      {!locked && u.accessory === 'star' && <Star x={150} y={66} r={13} fill="#ffd45c" />}
      {!locked && u.accessory === 'moon' && (
        <path d="M158 50 a16 16 0 1 0 6 26 a12 12 0 1 1 -6 -26 z" fill="#fff3a6" stroke="#fff" strokeWidth={1.5} />
      )}
      {!locked && u.accessory === 'flower' && (
        <g transform="translate(58 66)">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 8} cy={Math.sin((a * Math.PI) / 180) * 8} r={7} fill="#ff9ec4" stroke="#fff" strokeWidth={1.2} />
          ))}
          <circle r={5.5} fill="#ffd45c" />
        </g>
      )}
      {!locked && u.accessory === 'bow' && (
        <g transform="translate(140 64) rotate(18)">
          <path d="M0 0 L-16 -10 L-16 10 Z M0 0 L16 -10 L16 10 Z" fill="#ff5fb0" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
          <circle r={5} fill="#ff8fc7" stroke="#fff" strokeWidth={1.5} />
        </g>
      )}
      {!locked && u.accessory === 'glasses' && (
        <g fill="rgba(255,255,255,0.25)" stroke="#ff5fa2" strokeWidth={3.5}>
          <circle cx="79" cy="120" r="17" />
          <circle cx="121" cy="120" r="17" />
          <path d="M96 118 Q100 114 104 118" fill="none" />
        </g>
      )}
      {!locked && u.accessory === 'crown' && (
        <g>
          <path d="M74 66 L78 40 L90 54 L100 32 L110 54 L122 40 L126 66 Z" fill="#ffcc33" stroke="#e0a100" strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx="100" cy="56" r="4.5" fill="#ff5f8f" />
          <circle cx="84" cy="60" r="3.2" fill="#57b8ff" />
          <circle cx="116" cy="60" r="3.2" fill="#4fd8a8" />
        </g>
      )}
      {!locked && u.accessory === 'tiara' && (
        <g strokeLinejoin="round">
          <path d="M74 72 Q78 62 84 64 L88 54 L94 62 L100 44 L106 62 L112 54 L116 64 Q122 62 126 72 Q100 64 74 72 Z" fill="#eef1ff" stroke="#9aa8d8" strokeWidth={2.2} />
          <path d="M100 47 L107 56 L100 66 L93 56 Z" fill="#9fe8ff" stroke="#fff" strokeWidth={1.5} />
          <circle cx="88" cy="60" r="2.8" fill="#ff8fc7" />
          <circle cx="112" cy="60" r="2.8" fill="#c08bff" />
        </g>
      )}
      {!locked && u.accessory === 'butterfly' && (
        <g transform="translate(152 64) rotate(18)" stroke="#fff" strokeWidth={1.4}>
          <ellipse cx="-9" cy="-6" rx="10" ry="8" fill="#b06bff" />
          <ellipse cx="9" cy="-6" rx="10" ry="8" fill="#ff9a3c" />
          <ellipse cx="-7" cy="7" rx="7" ry="6" fill="#ff6fa6" />
          <ellipse cx="7" cy="7" rx="7" ry="6" fill="#ffd23f" />
          <rect x="-2" y="-11" width="4" height="22" rx="2" fill="#5a3d7a" stroke="none" />
          <path d="M-1 -11 Q-5 -18 -8 -19 M1 -11 Q5 -18 8 -19" stroke="#5a3d7a" fill="none" strokeLinecap="round" />
        </g>
      )}
      {!locked && u.accessory === 'snowflake' && (
        <g transform="translate(152 62)" stroke="#5fb8ff" strokeWidth={3} strokeLinecap="round" fill="none">
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M0 -15 L0 15 M0 -10 L-5 -14 M0 -10 L5 -14 M0 10 L-5 14 M0 10 L5 14" />
            </g>
          ))}
          <circle r="3" fill="#fff" stroke="#5fb8ff" strokeWidth={2} />
        </g>
      )}
      {!locked && u.accessory === 'bubbles' && (
        <g fill="rgba(255,255,255,0.55)" stroke="#3ab8e8" strokeWidth={2}>
          <circle cx="150" cy="72" r="8" />
          <circle cx="163" cy="53" r="5.5" />
          <circle cx="152" cy="38" r="3.8" />
          <path d="M146 68 Q148 66 151 66" stroke="#fff" fill="none" strokeLinecap="round" />
        </g>
      )}
      {!locked && u.accessory === 'planet' && (
        <g transform="translate(153 60)">
          <circle r="12" fill="#ffb86c" stroke="#fff" strokeWidth={1.5} />
          <path d="M-8 -4 Q0 -8 8 -3" stroke="#ff8f5c" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <ellipse rx="21" ry="6" transform="rotate(-18)" fill="none" stroke="#8be9fd" strokeWidth={3} />
        </g>
      )}
      {!locked && u.accessory === 'rainbow' && (
        <g transform="translate(152 74)" fill="none" strokeLinecap="round">
          {['#ff5f7e', '#ffa53b', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff'].map((c, i) => (
            <path key={c} d={`M${-22 + i * 3} 0 A${22 - i * 3} ${22 - i * 3} 0 0 1 ${22 - i * 3} 0`} stroke={c} strokeWidth={3.2} />
          ))}
          <circle cx="-22" cy="2" r="6" fill="#fff" />
          <circle cx="22" cy="2" r="6" fill="#fff" />
        </g>
      )}

      {!locked && u.sparkle && SPARKLES.map((p, i) => (
        <g key={i}>
          <Star x={p.x} y={p.y} r={p.r} fill={i % 2 ? m(i) : '#ffd45c'} />
          {!still && (
            <animate attributeName="opacity" values="1;0.2;1" dur="2.2s" begin={`${p.d}s`} repeatCount="indefinite" />
          )}
        </g>
      ))}
    </svg>
  )
}
