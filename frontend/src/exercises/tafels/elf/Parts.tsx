// The parts the drawings of the Elfendorp are built from: the polar sky,
// snow, elves, the Kerstman, reindeer, the sleigh, presents... All SVG,
// drawn in a viewBox of 400 by 200, like the parts of the Heksenbos.
import type { ReactNode } from 'react'
import { at } from '../heks/Parts'

type P = { x: number; y: number; s?: number }

const SKIN = '#ffd9b8'
const INK = '#2a1a30'

// ---- sky, snow and houses ---------------------------------------------------

type PoleTone = 'night' | 'dawn' | 'storm'
const POLE: Record<PoleTone, [string, string]> = {
  night: ['#0d1b4a', '#2f5f9e'], dawn: ['#4a4fa8', '#ffc9a8'], storm: ['#1b2540', '#56658a'],
}

// The sky over the North Pole, with the northern lights.
export function PoleSky({ tone = 'night', stars = 14, aurora = true, moon }: { tone?: PoleTone; stars?: number; aurora?: boolean; moon?: boolean }) {
  const [top, bottom] = POLE[tone]
  return (
    <>
      <defs>
        <linearGradient id={`elf-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#elf-${tone})`} />
      {aurora && (
        <g opacity=".5">
          <path d="M0 46 Q70 6 150 34 T300 22 T400 40 V66 Q330 46 260 60 T110 62 T0 84Z" fill="#5fdc8a" opacity=".5" />
          <path d="M0 70 Q90 36 180 58 T400 50 V72 Q300 66 220 84 T0 100Z" fill="#7ce8d8" opacity=".35" />
          <path d="M0 36 Q100 0 210 22 T400 12 V28 Q300 28 220 44 T0 60Z" fill="#c08bff" opacity=".3" />
        </g>
      )}
      {Array.from({ length: stars }, (_, i) => (
        <circle key={i} className="hx-twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }}
          cx={(i * 73 + 20) % 390 + 5} cy={(i * 41 + 12) % 100 + 6} r={i % 4 === 0 ? 2.2 : 1.3} fill="#fff" />
      ))}
      {moon && <><circle cx="330" cy="42" r="36" fill="#fff" opacity=".12" /><circle cx="330" cy="42" r="24" fill="#fdf6d8" /></>}
    </>
  )
}

// Hills of snow.
export const Snow = ({ y = 168, c = '#eaf6ff', shade = '#cfe6f7' }: { y?: number; c?: string; shade?: string }) => (
  <>
    <path d={`M0 ${y} Q90 ${y - 16} 200 ${y - 4} T400 ${y - 8} V200 H0Z`} fill={c} />
    <path d={`M0 ${y + 18} Q120 ${y + 4} 230 ${y + 16} T400 ${y + 10} V200 H0Z`} fill={shade} opacity=".6" />
  </>
)

// A house of the elves, with snow on the roof and light in the window.
export function Cottage({ x, y = 170, s = 1, c = '#b5533c', door = '#3f8f5a' }: { x: number; y?: number; s?: number; c?: string; door?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <rect x="14" y="-62" width="10" height="20" fill="#7a3a2a" /><rect x="12" y="-66" width="14" height="6" rx="3" fill="#fff" />
      <circle className="hx-smoke" cx="19" cy="-70" r="5" fill="#dfeaf5" />
      <path d="M-30 0 V-30 H30 V0Z" fill={c} />
      <path d="M-38 -28 L0 -60 L38 -28 Q28 -34 19 -28 Q10 -35 0 -28 Q-10 -35 -19 -28 Q-28 -34 -38 -28Z" fill="#fff" />
      <path d="M-8 0 V-16 a8 8 0 0 1 16 0 V0Z" fill={door} /><circle cx="4" cy="-9" r="1.6" fill="#ffd45c" />
      <rect x="-25" y="-22" width="12" height="12" rx="2" fill="#ffe48a" /><path d="M-19 -22 v12 M-25 -16 h12" stroke={c} strokeWidth="1.5" />
      <rect x="14" y="-22" width="12" height="12" rx="2" fill="#ffe48a" /><path d="M20 -22 v12 M14 -16 h12" stroke={c} strokeWidth="1.5" />
    </g>
  )
}

// The inside of the workshop: wooden walls, a floor and a window.
export function Workshop({ window: win = true, lights = true, c = '#6b3f2a', floor = '#3d241a' }: { window?: boolean; lights?: boolean; c?: string; floor?: string }) {
  return (
    <>
      <rect width="400" height="200" fill={c} />
      <path d="M0 40 H400 M0 80 H400 M0 120 H400 M70 0 V40 M210 0 V40 M330 0 V40 M130 40 V80 M280 40 V80 M50 80 V120 M190 80 V120 M350 80 V120" stroke="#000" strokeOpacity=".14" strokeWidth="2" />
      <rect y="160" width="400" height="40" fill={floor} />
      <path d="M0 160 H400" stroke="#000" strokeOpacity=".25" strokeWidth="3" />
      {win && (
        <g>
          <rect x="296" y="28" width="74" height="62" rx="8" fill="#10224f" stroke="#f6ecd6" strokeWidth="6" />
          <path d="M333 28 v62 M296 59 h74" stroke="#f6ecd6" strokeWidth="4" />
          {[[310, 42], [350, 50], [320, 74], [356, 78], [342, 36]].map(([cx, cy], i) => <circle key={i} className="hx-twinkle" style={{ animationDelay: `${i * 0.4}s` }} cx={cx} cy={cy} r="2" fill="#fff" />)}
          <path d="M292 90 h82" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {lights && (
        <g>
          <path d="M0 10 Q70 32 140 12 T280 12 T400 14" stroke="#1f6b3f" strokeWidth="3" fill="none" />
          {[[24, 17, '#ff5f7e'], [70, 22, '#ffd45c'], [116, 17, '#4fb4ff'], [164, 17, '#ff5f7e'], [210, 22, '#5fdc8a'], [256, 17, '#ffd45c'], [300, 15, '#4fb4ff']].map(([cx, cy, col], i) => (
            <circle key={i} className="hx-twinkle" style={{ animationDelay: `${i * 0.3}s` }} cx={cx} cy={cy as number + 4} r="4.5" fill={col as string} />
          ))}
        </g>
      )}
    </>
  )
}

// A row of roofs with chimneys, seen from above the village.
export const Roofs = ({ y = 150 }: { y?: number }) => (
  <g>
    {[[40, 0, '#b5533c'], [150, 14, '#7a4a8a'], [262, 4, '#3f7f8f'], [360, 18, '#b5533c']].map(([x, dy, c], i) => (
      <g key={i} transform={`translate(${x} ${y + (dy as number)})`}>
        <rect x="-44" y="0" width="88" height="60" fill={c as string} />
        <rect x="14" y="-44" width="16" height="30" fill="#7a3a2a" /><rect x="11" y="-49" width="22" height="7" rx="3.5" fill="#fff" />
        <path d="M-54 4 L0 -34 L54 4 Q40 -4 27 4 Q13 -5 0 4 Q-13 -5 -27 4 Q-40 -4 -54 4Z" fill="#fff" />
        <rect x="-9" y="18" width="18" height="18" rx="3" fill="#ffe48a" />
      </g>
    ))}
  </g>
)

// ---- the people of the North Pole ------------------------------------------

type ElfProps = P & { flip?: boolean; c?: string; hat?: string; glad?: boolean; wave?: boolean; d?: number; jump?: boolean }

// An elf: pointed ears, a pointed hat with a bell and curly shoes.
export function Elf({ x, y, s = 1, flip, c = '#3fae5a', hat = '#e0304f', glad = true, wave, jump, d = 0 }: ElfProps) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className={jump ? 'hx-hover' : undefined} style={{ animationDelay: `${d}s` }}>
        <path d="M-5 -12 V-3 M5 -12 V-3" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M-5 -9 h.1 M5 -9 h.1 M-5 -5 h.1 M5 -5 h.1" stroke="#e0304f" strokeWidth="5" />
        <path d="M-13 0 Q-16 -7 -11 -6 Q-6 -8 -2 -3 V0Z M2 0 V-3 Q6 -8 11 -6 Q16 -7 13 0Z" fill={INK} />
        <path d="M-11 -12 Q-12 -31 0 -33 Q12 -31 11 -12 L7 -8 L3.500 -12 L0 -8 L-3.500 -12 L-7 -8Z" fill={c} />
        <rect x="-11" y="-21" width="22" height="4.500" fill={INK} /><rect x="-3" y="-22" width="6" height="6.500" rx="1" fill="#ffd45c" />
        <path d="M-9 -28 L-16 -18" stroke={c} strokeWidth="5" strokeLinecap="round" /><circle cx="-16.500" cy="-17" r="3" fill={SKIN} />
        {wave
          ? <><path d="M9 -28 L18 -40" stroke={c} strokeWidth="5" strokeLinecap="round" /><circle cx="19" cy="-41.500" r="3" fill={SKIN} /></>
          : <><path d="M9 -28 L16 -18" stroke={c} strokeWidth="5" strokeLinecap="round" /><circle cx="16.500" cy="-17" r="3" fill={SKIN} /></>}
        <path d="M-9 -42 L-20 -47 L-9 -36Z M9 -42 L20 -47 L9 -36Z" fill={SKIN} />
        <circle cy="-41" r="10.500" fill={SKIN} />
        <circle cx="-3.500" cy="-42" r="1.600" fill={INK} /><circle cx="4" cy="-42" r="1.600" fill={INK} />
        <circle cx="-7" cy="-38" r="2.200" fill="#ff9aa8" opacity=".7" /><circle cx="7.500" cy="-38" r="2.200" fill="#ff9aa8" opacity=".7" />
        {glad
          ? <path d="M-3 -37 q3.500 3.500 7 0" stroke={INK} strokeWidth="1.500" fill="none" strokeLinecap="round" />
          : <path d="M-3 -35 q3.500 -3 7 0" stroke={INK} strokeWidth="1.500" fill="none" strokeLinecap="round" />}
        <path d="M-11 -47 Q-4 -68 13 -63 Q5 -59 11 -47Z" fill={hat} />
        <rect x="-12.500" y="-50" width="25" height="5.500" rx="2.700" fill="#fff" />
        <circle cx="14" cy="-63" r="3.200" fill="#ffd45c" />
      </g>
    </g>
  )
}

// The Kerstman.
export function Santa({ x, y, s = 1, flip, wave }: P & { flip?: boolean; wave?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <ellipse cx="-10" cy="-3" rx="10" ry="5" fill={INK} /><ellipse cx="10" cy="-3" rx="10" ry="5" fill={INK} />
      <path d="M-21 -6 Q-28 -46 0 -50 Q28 -46 21 -6Z" fill="#e0304f" />
      <rect x="-22" y="-12" width="44" height="7" rx="3.500" fill="#fff" />
      <rect x="-23.500" y="-29" width="47" height="6.500" fill={INK} /><rect x="-5.500" y="-31" width="11" height="10.500" rx="2" fill="#ffd45c" /><rect x="-2.500" y="-28" width="5" height="4.500" fill={INK} />
      <path d="M-19 -40 L-30 -24" stroke="#e0304f" strokeWidth="10" strokeLinecap="round" /><circle cx="-31" cy="-22" r="5.500" fill="#2f7a44" />
      {wave
        ? <><path d="M19 -40 L32 -56" stroke="#e0304f" strokeWidth="10" strokeLinecap="round" /><circle cx="33.500" cy="-58" r="5.500" fill="#2f7a44" /></>
        : <><path d="M19 -40 L30 -24" stroke="#e0304f" strokeWidth="10" strokeLinecap="round" /><circle cx="31" cy="-22" r="5.500" fill="#2f7a44" /></>}
      <circle cy="-58" r="13.500" fill={SKIN} />
      <path d="M-14 -60 Q-18 -36 0 -31 Q18 -36 14 -60 Q9 -49 0 -51 Q-9 -49 -14 -60Z" fill="#fff" />
      <path d="M-9 -53 Q-4.500 -58 0 -53 Q4.500 -58 9 -53 Q4.500 -48 0 -52 Q-4.500 -48 -9 -53Z" fill="#eef3f8" />
      <circle cy="-56" r="2.800" fill="#ff9aa8" />
      <circle cx="-5.500" cy="-61" r="1.700" fill={INK} /><circle cx="5.500" cy="-61" r="1.700" fill={INK} />
      <path d="M-14 -66 Q-6 -90 17 -81 Q8 -76 14 -66Z" fill="#e0304f" />
      <rect x="-16" y="-70" width="32" height="7.500" rx="3.700" fill="#fff" /><circle cx="18.500" cy="-81" r="5" fill="#fff" />
    </g>
  )
}

type DeerProps = P & { flip?: boolean; fly?: boolean; c?: string; antlers?: boolean; star?: boolean; shy?: boolean; bell?: boolean; spots?: boolean; d?: number }

// A reindeer, seen from the side. Vlok has a white star on the forehead.
// Without antlers and with spots it is a deer of the Eenhoornvallei.
export function Reindeer({ x, y, s = 1, flip, fly, c = '#a8703f', antlers = true, star, shy, bell = true, spots, d = 0 }: DeerProps) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className={fly ? 'hx-hover' : undefined} style={{ animationDelay: `${d}s` }}>
        {fly
          ? <path d="M-14 -20 L-24 -8 M-7 -19 L-13 -5 M9 -19 L19 -8 M16 -21 L28 -13" stroke="#8a5a34" strokeWidth="5" strokeLinecap="round" />
          : <path d="M-14 -20 V-3 M-7 -20 V-3 M9 -20 V-3 M16 -20 V-3" stroke="#8a5a34" strokeWidth="5" strokeLinecap="round" />}
        <path d="M-21 -31 q-8 -3 -6 -11 q6 2 8 7z" fill="#f6ecd6" />
        <ellipse cx="0" cy="-27" rx="22" ry="12" fill={c} />
        {spots && <g fill="#fff" opacity=".8"><circle cx="-8" cy="-32" r="2" /><circle cx="0" cy="-30" r="1.700" /><circle cx="-12" cy="-27" r="1.600" /><circle cx="6" cy="-33" r="1.600" /></g>}
        <path d="M11 -32 L20 -50 L31 -45 L23 -22Z" fill={c} />
        {bell && <><path d="M14 -37 L26 -31" stroke="#e0304f" strokeWidth="4" strokeLinecap="round" /><circle cx="21" cy="-30" r="2.800" fill="#ffd45c" /></>}
        <path d="M22 -58 L13 -64 L21 -51Z" fill="#8a5a34" />
        {antlers && <path d="M26 -59 L24 -76 M24.500 -69 L17 -75 M25 -73 L31 -81 M31 -59 L37 -73 M35 -68 L42 -72" stroke="#e6c79a" strokeWidth="3" strokeLinecap="round" fill="none" />}
        <ellipse cx="29" cy="-51" rx="11" ry="9" fill={c} /><ellipse cx="38" cy="-47" rx="7.500" ry="5.800" fill="#c99564" />
        <circle cx="44" cy="-48" r="3" fill={INK} />
        {star && <path d="M28 -62 L29.500 -58.500 L33 -58 L30.300 -55.800 L31 -52.300 L28 -54.200 L25 -52.300 L25.700 -55.800 L23 -58 L26.500 -58.500Z" fill="#fff" />}
        {shy
          ? <path d="M29 -50 q2.500 -2.500 5 0" stroke={INK} strokeWidth="1.600" fill="none" strokeLinecap="round" />
          : <><circle cx="32" cy="-52" r="2" fill={INK} /><circle cx="32.700" cy="-52.700" r=".7" fill="#fff" /></>}
      </g>
    </g>
  )
}

// The sleigh of the Kerstman.
export function Sleigh({ x, y, s = 1, flip, load = true, santa }: P & { flip?: boolean; load?: boolean; santa?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      {load && (
        <g>
          <path d="M-36 -34 Q-44 -64 -20 -64 Q2 -62 -4 -34Z" fill="#8a5a34" /><path d="M-26 -62 q6 -8 12 0" stroke="#ffd45c" strokeWidth="3" fill="none" />
          <rect x="-4" y="-50" width="14" height="16" fill="#4fb4ff" /><rect x="1" y="-50" width="4" height="16" fill="#fff" />
        </g>
      )}
      {santa && <Santa x={12} y={-24} s={0.6} wave />}
      <path d="M-38 0 H30 Q44 0 44 -13" stroke="#ffd45c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M-24 0 V-9 M20 0 V-9" stroke="#ffd45c" strokeWidth="3" />
      <path d="M-40 -8 H30 Q30 -27 46 -31 Q35 -40 22 -27 H-20 Q-22 -42 -40 -42Z" fill="#c4263f" />
      <path d="M-40 -13 H29" stroke="#ffd45c" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

// The sleigh in the air with its reindeer in front.
export function Team({ x, y, s = 1, flip, lead, santa = true }: P & { flip?: boolean; lead?: boolean; santa?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M40 -30 L132 -34" stroke="#ffd45c" strokeWidth="1.500" />
      <Sleigh x={0} y={0} santa={santa} />
      <Reindeer x={78} y={-2} s={0.8} fly d={0.2} />
      <Reindeer x={128} y={-8} s={0.8} fly star={lead} d={0.5} />
    </g>
  )
}

export const Gift = ({ x, y, s = 1, c = '#e0304f', r = '#ffd45c', rot = 0 }: P & { c?: string; r?: string; rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <rect x="-10" y="-15" width="20" height="15" rx="1.500" fill={c} /><rect x="-12" y="-20" width="24" height="6" rx="2" fill={c} /><rect x="-12" y="-20" width="24" height="6" rx="2" fill="#fff" opacity=".18" />
    <rect x="-2.500" y="-20" width="5" height="20" fill={r} />
    <path d="M0 -20 Q-10 -31 -11 -22 Q-6 -19 0 -20 Q10 -31 11 -22 Q6 -19 0 -20Z" fill={r} />
  </g>
)

// The big Christmas tree; lit turns the lights on and star puts the star on top.
export function XmasTree({ x, y = 172, s = 1, lit = true, star = true }: { x: number; y?: number; s?: number; lit?: boolean; star?: boolean }) {
  const bulbs: [number, number, string][] = [[-26, -22, '#ff5f7e'], [-6, -30, '#ffd45c'], [16, -22, '#4fb4ff'], [32, -16, '#ff8fc7'], [-18, -52, '#4fb4ff'], [2, -60, '#ff5f7e'], [20, -52, '#ffd45c'], [-10, -84, '#ffd45c'], [8, -90, '#ff8fc7'], [-34, -16, '#5fe8ff']]
  return (
    <g transform={at(x, y, s)}>
      <rect x="-7" y="-12" width="14" height="12" fill="#5a3d2b" />
      <path d="M-46 -10 L0 -64 L46 -10Z M-37 -44 L0 -94 L37 -44Z M-27 -76 L0 -118 L27 -76Z" fill={lit ? '#1f7a45' : '#17523a'} />
      <path d="M-27 -76 L-16 -93 Q-8 -84 0 -90 Q8 -84 16 -93 L27 -76 Q13 -86 0 -78 Q-13 -86 -27 -76Z M-37 -44 L-24 -62 Q-12 -52 0 -58 Q12 -52 24 -62 L37 -44 Q18 -55 0 -46 Q-18 -55 -37 -44Z" fill="#fff" opacity=".9" />
      {bulbs.map(([bx, by, c], i) => (
        <circle key={i} className={lit ? 'hx-twinkle' : undefined} style={{ animationDelay: `${(i % 5) * 0.35}s` }} cx={bx} cy={by} r="4.200" fill={lit ? c : '#31524a'} />
      ))}
      {star && (
        <g transform="translate(0 -124)">
          <circle r="17" fill="#ffe48a" opacity=".3" />
          <path className="hx-spark" d="M0 -14 L4 -5 L14 -4 L6.500 2.500 L9 12 L0 7 L-9 12 L-6.500 2.500 L-14 -4 L-4 -5Z" fill="#ffd45c" stroke="#f0a500" strokeWidth="1" />
        </g>
      )}
    </g>
  )
}

// A wish list: a sheet of paper with lines on it.
export const Letter = ({ x, y, s = 1, rot = 0, fly, d = 0 }: P & { rot?: number; fly?: boolean; d?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <g className={fly ? 'hx-hover' : undefined} style={{ animationDelay: `${d}s` }}>
      <rect x="-9" y="-12" width="18" height="24" rx="2" fill="#fffdf2" stroke="#e6d9b8" strokeWidth="1" />
      <path d="M-5 -6 h10 M-5 -1 h10 M-5 4 h7" stroke="#b9a37a" strokeWidth="1.600" strokeLinecap="round" />
      <path d="M2 7 l1.500 -3 l1.500 3 l-3 -2 h3z" fill="#e0304f" />
    </g>
  </g>
)

export const Teddy = ({ x, y, s = 1, rot = 0, c = '#c98a4f' }: P & { rot?: number; c?: string }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <circle cx="-9" cy="-30" r="4.500" fill={c} /><circle cx="9" cy="-30" r="4.500" fill={c} />
    <ellipse cx="-11" cy="-12" rx="4.500" ry="6" fill={c} /><ellipse cx="11" cy="-12" rx="4.500" ry="6" fill={c} />
    <ellipse cx="-6" cy="-2" rx="5" ry="4" fill={c} /><ellipse cx="6" cy="-2" rx="5" ry="4" fill={c} />
    <ellipse cy="-11" rx="10" ry="10.500" fill={c} /><ellipse cy="-9" rx="5.500" ry="6" fill="#e9c79a" />
    <circle cy="-25" r="9.500" fill={c} /><ellipse cy="-22.500" rx="4.500" ry="3.500" fill="#e9c79a" />
    <circle cx="-3.500" cy="-27" r="1.300" fill={INK} /><circle cx="3.500" cy="-27" r="1.300" fill={INK} /><circle cy="-23.500" r="1.400" fill={INK} />
  </g>
)

// The toy machine of the workshop.
export function Machine({ x, y, s = 1, wild }: P & { wild?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M-50 0 V-70 Q-50 -80 -40 -80 H40 Q50 -80 50 -70 V0Z" fill="#4f8fa8" />
      <path d="M-50 -18 H50" stroke="#3a6f86" strokeWidth="4" />
      <path d="M-26 -80 L-34 -104 H10 L2 -80Z" fill="#c9952f" /><ellipse cx="-12" cy="-104" rx="22" ry="5" fill="#8a6420" />
      <path d="M30 -80 V-96 Q30 -108 44 -108 H60" stroke="#7a8a9a" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="-26" cy="-52" r="13" fill="#f6ecd6" stroke="#2a3a4a" strokeWidth="3" />
      <g transform="translate(-26 -52)"><g className={wild ? 'hx-spin' : undefined}><circle r="9" fill="none" /><path d="M0 0 L7 -7" stroke="#e0304f" strokeWidth="3" strokeLinecap="round" /></g></g>
      <rect x="2" y="-64" width="36" height="24" rx="4" fill="#12264f" />
      {[[10, -52, '#ff5f7e'], [20, -52, '#ffd45c'], [30, -52, '#5fdc8a']].map(([cx, cy, c], i) => (
        <circle key={i} className={wild ? 'hx-flash' : 'hx-twinkle'} style={{ animationDelay: `${i * 0.3}s` }} cx={cx} cy={cy} r="4" fill={c as string} />
      ))}
      <rect x="-20" y="-14" width="40" height="14" rx="3" fill="#1a1030" />
      {wild && <circle className="hx-smoke" cx="62" cy="-112" r="7" fill="#dfeaf5" />}
    </g>
  )
}

// The conveyor belt.
export const Belt = ({ x, y, w = 240 }: { x: number; y: number; w?: number }) => (
  <g>
    <rect x={x} y={y} width={w} height="16" rx="8" fill="#2a3a4a" />
    <path d={`M${x + 12} ${y + 8} H${x + w - 12}`} stroke="#7a8a9a" strokeWidth="3" strokeDasharray="10 10" />
    {[0.12, 0.5, 0.88].map((k) => <path key={k} d={`M${x + w * k} ${y + 16} V${y + 40}`} stroke="#5a3d2b" strokeWidth="8" />)}
  </g>
)

// A wind-up robot.
export const Robot = ({ x, y, s = 1, flip, c = '#8fb0f0', d = 0 }: P & { flip?: boolean; c?: string; d?: number }) => (
  <g transform={at(x, y, s, flip)}>
    <g className="hx-buck" style={{ animationDelay: `${d}s` }}>
      <path d="M-7 -4 V0 M7 -4 V0" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <rect x="-12" y="-24" width="24" height="20" rx="4" fill={c} /><rect x="-9" y="-40" width="18" height="15" rx="4" fill={c} />
      <circle cx="-3.500" cy="-33" r="2.600" fill="#ffe14d" /><circle cx="4" cy="-33" r="2.600" fill="#ffe14d" />
      <path d="M0 -40 V-46" stroke={INK} strokeWidth="2" /><circle cy="-47.500" r="2.500" fill="#ff5f7e" />
      <rect x="-5" y="-19" width="10" height="8" rx="2" fill="#12264f" />
      <path d="M-12 -14 H-19" stroke="#c9952f" strokeWidth="3" /><path d="M-19 -14 m0 -5 a4 5 0 1 0 0.1 0" fill="none" stroke="#c9952f" strokeWidth="2.500" />
    </g>
  </g>
)

// A big lever with a red knob.
export const Lever = ({ x, y, s = 1, down }: P & { down?: boolean }) => (
  <g transform={at(x, y, s)}>
    <path d="M-22 0 V-12 Q-22 -20 -14 -20 H14 Q22 -20 22 -12 V0Z" fill="#2a3a4a" />
    <g transform={`rotate(${down ? 40 : -32} 0 -14)`}>
      <path d="M0 -14 V-64" stroke="#c9d0e0" strokeWidth="7" strokeLinecap="round" /><circle cy="-68" r="11" fill="#e0304f" /><circle cx="-3.500" cy="-71.500" r="3" fill="#fff" opacity=".5" />
    </g>
  </g>
)

// A polar bear: big is mother bear, otherwise the cub Bolle.
export function IceBear({ x, y, s = 1, flip, sleep, sit }: P & { flip?: boolean; sleep?: boolean; sit?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      {sit
        ? <><ellipse cx="-2" cy="-14" rx="17" ry="15" fill="#fff" /><ellipse cx="-10" cy="-2" rx="7" ry="4" fill="#f1f7fc" /><ellipse cx="8" cy="-2" rx="7" ry="4" fill="#f1f7fc" /></>
        : <><path d="M-18 -10 V-1 M-8 -8 V-1 M8 -8 V-1 M17 -10 V-1" stroke="#f1f7fc" strokeWidth="8" strokeLinecap="round" /><ellipse cx="0" cy="-16" rx="24" ry="13" fill="#fff" /><circle cx="-24" cy="-18" r="4" fill="#fff" /></>}
      <g transform={sit ? 'translate(-18 -14)' : undefined}>
        <circle cx="13" cy="-34" r="4.500" fill="#fff" /><circle cx="29" cy="-34" r="4.500" fill="#fff" /><circle cx="13" cy="-34" r="2" fill="#dbe9f4" /><circle cx="29" cy="-34" r="2" fill="#dbe9f4" />
        <circle cx="21" cy="-25" r="12" fill="#fff" /><ellipse cx="25" cy="-21" rx="6.500" ry="5" fill="#f1f7fc" />
        <ellipse cx="27" cy="-23" rx="2.600" ry="2" fill={INK} />
        {sleep
          ? <path d="M15 -27 q2.500 2 5 0 M24 -28 q2.500 2 5 0" stroke={INK} strokeWidth="1.500" fill="none" strokeLinecap="round" />
          : <><circle cx="17.500" cy="-28" r="1.700" fill={INK} /><circle cx="26.500" cy="-29" r="1.700" fill={INK} /></>}
        <path d="M24 -18 q2.500 2 5 0" stroke={INK} strokeWidth="1.200" fill="none" strokeLinecap="round" />
      </g>
    </g>
  )
}

// Grom, the ice dwarf: a blue hood, a beard of ice.
export function Grom({ x, y, s = 1, flip, glad, star }: P & { flip?: boolean; glad?: boolean; star?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <ellipse cx="-8" cy="-2" rx="8" ry="4" fill="#1d3a6b" /><ellipse cx="8" cy="-2" rx="8" ry="4" fill="#1d3a6b" />
      <path d="M-16 -4 Q-20 -34 0 -36 Q20 -34 16 -4Z" fill="#3f6fb0" />
      <path d="M-13 -30 L-22 -18 M13 -30 L22 -18" stroke="#3f6fb0" strokeWidth="7" strokeLinecap="round" /><circle cx="-22.500" cy="-17" r="4" fill="#cfe9ff" /><circle cx="22.500" cy="-17" r="4" fill="#cfe9ff" />
      <path d="M-14 -40 Q-16 -62 4 -70 Q0 -62 14 -40Z" fill="#274f8a" />
      <circle cy="-42" r="12" fill="#cfe9ff" />
      <path d="M-12 -42 L-10 -24 L-6 -32 L-3 -20 L0 -31 L3 -20 L6 -32 L10 -24 L12 -42 Q0 -34 -12 -42Z" fill="#fff" />
      <circle cx="-4.500" cy="-45" r="1.700" fill={INK} /><circle cx="4.500" cy="-45" r="1.700" fill={INK} />
      {glad
        ? <path d="M-4 -39 q4 3.500 8 0" stroke={INK} strokeWidth="1.500" fill="none" strokeLinecap="round" />
        : <><path d="M-8 -49.500 L-2 -47.500 M8 -49.500 L2 -47.500" stroke={INK} strokeWidth="1.800" strokeLinecap="round" /><path d="M-3.500 -38 q3.500 -2.500 7 0" stroke={INK} strokeWidth="1.500" fill="none" strokeLinecap="round" /></>}
      <circle cy="-41.500" r="2.400" fill="#8fc4f0" />
      {star && (
        <g transform="translate(0 -14)">
          <circle r="16" fill="#ffe48a" opacity=".35" />
          <path className="hx-spark" d="M0 -12 L3.500 -4 L12 -3.500 L5.500 2 L7.500 10.500 L0 6 L-7.500 10.500 L-5.500 2 L-12 -3.500 L-3.500 -4Z" fill="#ffd45c" stroke="#f0a500" strokeWidth="1" />
        </g>
      )}
    </g>
  )
}

// An owl: white in the snow, brown in the wood.
export function Owl({ x, y, s = 1, c = '#fff', c2 = '#dbe9f4', flip, wise }: P & { c?: string; c2?: string; flip?: boolean; wise?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-10 -34 L-13 -44 L-4 -38Z M10 -34 L13 -44 L4 -38Z" fill={c} />
      <ellipse cy="-18" rx="14" ry="18" fill={c} /><ellipse cy="-12" rx="8.500" ry="10" fill={c2} />
      <path d="M-14 -20 Q-20 -8 -12 0 Q-10 -10 -10 -20Z M14 -20 Q20 -8 12 0 Q10 -10 10 -20Z" fill={c2} />
      <circle cx="-5.500" cy="-26" r="5.500" fill="#fff" stroke={c2} strokeWidth="1" /><circle cx="5.500" cy="-26" r="5.500" fill="#fff" stroke={c2} strokeWidth="1" />
      <g className="hx-blink"><circle cx="-5.500" cy="-26" r="2.800" fill="#ffb020" /><circle cx="5.500" cy="-26" r="2.800" fill="#ffb020" /><circle cx="-5.500" cy="-26" r="1.400" fill={INK} /><circle cx="5.500" cy="-26" r="1.400" fill={INK} /></g>
      <path d="M-2 -22 L2 -22 L0 -17.500Z" fill="#ffb020" />
      <path d="M-6 0 v3 M-2.500 0 v3 M2.500 0 v3 M6 0 v3" stroke="#ffb020" strokeWidth="1.800" strokeLinecap="round" />
      {wise && <g fill="none" stroke={INK} strokeWidth="1.300"><circle cx="-5.500" cy="-26" r="6.500" /><circle cx="5.500" cy="-26" r="6.500" /><path d="M-12 -27 l-3 -2 M12 -27 l3 -2" /></g>}
    </g>
  )
}

// A lantern on a pole; lit gives it a glow.
export const Lantern = ({ x, y, s = 1, lit = true, d = 0 }: P & { lit?: boolean; d?: number }) => (
  <g transform={at(x, y, s)}>
    <path d="M0 0 V-50" stroke="#3b2a1a" strokeWidth="4" strokeLinecap="round" />
    {lit && <circle className="hx-twinkle" style={{ animationDelay: `${d}s` }} cy="-60" r="22" fill="#ffe48a" opacity=".35" />}
    <path d="M-8 -50 H8 L6 -70 H-6Z" fill={lit ? '#ffe48a' : '#55607a'} stroke="#3b2a1a" strokeWidth="2.500" strokeLinejoin="round" />
    <path d="M-9 -70 H9 L0 -79Z" fill="#3b2a1a" />
  </g>
)

export const Carrot = ({ x, y, s = 1, rot = 0 }: P & { rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <path d="M0 -14 q-7 -9 -9 -2 M0 -14 q0 -11 4 -9 M0 -14 q8 -8 9 -1" stroke="#5fdc8a" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M-7 -13 Q0 -18 7 -13 Q4 6 0 14 Q-4 6 -7 -13Z" fill="#ff9838" /><path d="M-3 -6 h5 M-2 1 h4" stroke="#d87a1f" strokeWidth="1.500" strokeLinecap="round" />
  </g>
)

// A sack of presents or of flour.
export const Sack = ({ x, y, s = 1, c = '#8a5a34' }: P & { c?: string }) => (
  <g transform={at(x, y, s)}>
    <path d="M-16 0 Q-24 -30 -6 -34 Q-10 -42 0 -42 Q10 -42 6 -34 Q24 -30 16 0Z" fill={c} /><path d="M-7 -34 h14" stroke="#ffd45c" strokeWidth="3" strokeLinecap="round" />
  </g>
)

// A pile of snow.
export const Mound = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}><path d="M-26 0 Q-22 -26 0 -26 Q22 -26 26 0Z" fill="#fff" /><path d="M-14 -8 Q-8 -18 4 -19" stroke="#cfe6f7" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
)

// A sheet of ice on the water.
export const Floe = ({ x, y, w = 60 }: { x: number; y: number; w?: number }) => (
  <g><path d={`M${x - w / 2} ${y} L${x - w / 2 + 8} ${y - 8} H${x + w / 2 - 6} L${x + w / 2} ${y} L${x + w / 2 - 8} ${y + 7} H${x - w / 2 + 6}Z`} fill="#eaf6ff" /><path d={`M${x - w / 2 + 6} ${y + 7} H${x + w / 2 - 8} L${x + w / 2} ${y}`} stroke="#9fcbe8" strokeWidth="3" fill="none" /></g>
)

// Paw prints in the snow, from (x, y) to the right and up.
export const Prints = ({ x, y, n = 4, big, dx = 34, dy = -6 }: { x: number; y: number; n?: number; big?: boolean; dx?: number; dy?: number }) => (
  <g fill="#9fb8d4">
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${x + i * dx} ${y + i * dy + (i % 2) * 8}) scale(${big ? 1.5 : 0.9})`}>
        <ellipse cy="2" rx="5" ry="4" /><circle cx="-5" cy="-4" r="2" /><circle cx="0" cy="-6.500" r="2" /><circle cx="5" cy="-4" r="2" />
      </g>
    ))}
  </g>
)

// The inside of an ice cave.
export function IceCave({ glow }: { glow?: boolean }) {
  return (
    <>
      <rect width="400" height="200" fill="#0f2a55" />
      {glow && <circle cx="300" cy="120" r="70" fill="#ffe48a" opacity=".22" />}
      <path d="M0 0 H400 V200 H0Z M40 200 Q20 80 120 44 Q200 20 290 46 Q380 80 362 200Z" fill="#1d4a86" fillRule="evenodd" />
      <path d="M0 0 H400 V46 L372 20 L350 70 L326 24 L300 58 L270 18 L246 76 L216 22 L190 60 L160 20 L132 74 L104 24 L78 62 L50 22 L24 68 L0 30Z" fill="#bfe6ff" />
      <path d="M0 200 V176 L30 150 L60 180 L96 160 L130 186 H280 L310 164 L344 184 L372 156 L400 178 V200Z" fill="#bfe6ff" />
    </>
  )
}

// A shelf with jars of biscuits.
export const Pantry = ({ x, y, w = 150 }: { x: number; y: number; w?: number }) => (
  <g>
    <rect x={x} y={y} width={w} height="7" rx="2" fill="#3d241a" />
    {Array.from({ length: Math.floor(w / 34) }, (_, i) => (
      <g key={i} transform={`translate(${x + 20 + i * 34} ${y})`}>
        <rect x="-10" y="-26" width="20" height="26" rx="5" fill="#f6ecd6" fillOpacity=".3" stroke="#fff" strokeWidth="1.500" />
        <rect x="-8" y="-31" width="16" height="6" rx="2" fill={['#e0304f', '#3fae5a', '#ffd45c'][i % 3]} />
        <circle cx="-3" cy="-8" r="4" fill="#d89a4f" /><circle cx="4" cy="-14" r="4" fill="#c98a4f" />
      </g>
    ))}
  </g>
)

// A group that floats (for things that fly through the air).
export const Float = ({ children, d = 0 }: { children: ReactNode; d?: number }) => (
  <g className="hx-hover" style={{ animationDelay: `${d}s` }}>{children}</g>
)

// Somebody is asleep.
export const Zzz = ({ x, y }: { x: number; y: number }) => (
  <g className="hx-hover" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${x} ${y} h10 l-10 12 h10`} strokeWidth="2.600" /><path d={`M${x + 16} ${y - 16} h7 l-7 9 h7`} strokeWidth="2" />
  </g>
)
