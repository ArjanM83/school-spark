// More parts, for the stories after the first six: a dragon, a ghost, a
// castle, snow and ice, the sea, a cake that lives, a house on chicken
// legs, sweets, cats... Like Parts.tsx: SVG in a viewBox of 400 by 200.
import type { ReactNode } from 'react'
import { DARK, Flame, Hat, Hut, Spark, Star, at, type Look } from './Parts'

type P = { x: number; y: number; s?: number }

// ---- the other witches ---------------------------------------------------

export const VRIES: Partial<Look> = { robe: '#8fd3ff', hem: '#5fa8e0', skin: '#d6efff', nose: '#8fb8ff', hair: '#ffffff', hat: '#e9f6ff', band: '#5fa8e0' }
export const JUF: Partial<Look> = { robe: '#3d4a6b', hem: '#2c3650', skin: '#b7d98a', nose: '#9cc76c', hair: '#d9d2e8', hat: '#232b45', band: '#f6ecd6' }
export const MIRROR: Partial<Look> = { robe: '#2f7f6e', hem: '#1f5c50', skin: '#a8e0c0', nose: '#7fc4a0', hair: '#4fb4ff', hat: '#0f2a2a', band: '#7be86a' }
export const BABA: Partial<Look> = { robe: '#a8552f', hem: '#7d3d20', skin: '#a9c97c', nose: '#8cb060', hair: '#f3f0ff', hat: '#4a2a1a', band: '#ffd45c' }
export const GEEUW: Partial<Look> = { robe: '#bcd3ff', hem: '#8fb0f0', skin: '#b5dba0', nose: '#98c480', hair: '#c9a36b', hat: '#8fb0f0', band: '#ffffff' }
export const ZOET: Partial<Look> = { robe: '#ff8fc7', hem: '#ff5fa8', skin: '#ffd9d0', nose: '#ffb3a8', hair: '#ffd0ec', hat: '#ff5fa8', band: '#ffffff' }
export const MIAUW: Partial<Look> = { robe: '#e08a3c', hem: '#b8661f', skin: '#f6d2a8', nose: '#e8b888', hair: '#e08a3c', hat: '#e08a3c', band: '#ffd45c' }
export const OPPER: Partial<Look> = { robe: '#8a1638', hem: '#5c0c24', skin: '#b9c9b0', nose: '#9cb094', hair: '#0e0822', hat: '#0b0618', band: '#ffd45c' }
export const KIDS: Partial<Look>[] = [
  { robe: '#ff6fae', hem: '#e04b8f', hair: '#ffd45c' }, { robe: '#4fb4ff', hem: '#2f8fe0', hair: '#7a4be0' }, { robe: '#5fdc8a', hem: '#35b868', hair: '#ff7a3d' },
  { robe: '#ffa53b', hem: '#e0801f', hair: '#3b2a5a' },
]

// A baby witch: a round green head with one tooth, in a bundle.
export function BabyWitch({ x, y, s = 1, flip, cry }: P & { flip?: boolean; cry?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <ellipse cx="0" cy="-7" rx="13" ry="9" fill="#5a2f9e" />
      <ellipse cx="-12" cy="-8" rx="5" ry="3.5" fill="#93d96b" /><ellipse cx="13" cy="-9" rx="5" ry="3.5" fill="#93d96b" />
      <circle cx="0" cy="-24" r="13" fill="#93d96b" />
      <path d="M-3 -37 q2 -8 7 -4 q-1 3 -3 4z" fill="#ff7a3d" />
      <circle cx="11" cy="-22" r="3" fill="#7cc452" />
      <circle cx="-4" cy="-27" r="2.2" fill="#1a1030" /><circle cx="6" cy="-27" r="2.2" fill="#1a1030" />
      {cry
        ? <><ellipse cx="1" cy="-17" rx="5" ry="4" fill="#1a1030" /><rect x="-1" y="-21" width="3.4" height="3.4" fill="#fff" /><path d="M-8 -24 q-2 5 0 7 M10 -24 q2 5 0 7" stroke="#57b8ff" strokeWidth="2.2" fill="none" strokeLinecap="round" /></>
        : <><path d="M-5 -19 q6 7 12 0z" fill="#1a1030" /><rect x="-1" y="-19" width="3.4" height="3.4" fill="#fff" /></>}
    </g>
  )
}

// ---- dragons -------------------------------------------------------------

// Vonkje, the baby dragon. Sits and looks to the right.
export function Vonkje({ x, y, s = 1, flip, sleep, fire }: P & { flip?: boolean; sleep?: boolean; fire?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-12 -6 Q-32 0 -30 -18" stroke="#ff7a45" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M-37 -17 L-30 -30 L-23 -17Z" fill="#e0502f" />
      <path d="M-6 -22 Q-24 -46 -32 -26 Q-24 -28 -22 -19 Q-15 -24 -8 -16Z" fill="#e0502f" />
      <ellipse cx="0" cy="-14" rx="15" ry="14" fill="#ff7a45" /><ellipse cx="4" cy="-10" rx="9" ry="10" fill="#ffd98a" />
      <ellipse cx="-5" cy="0" rx="6" ry="3.5" fill="#e0502f" /><ellipse cx="9" cy="0" rx="6" ry="3.5" fill="#e0502f" />
      <path d="M3 -46 L5 -56 L10 -47Z M12 -47 L16 -56 L19 -45Z" fill="#ffd45c" />
      <circle cx="10" cy="-36" r="13" fill="#ff7a45" /><ellipse cx="21" cy="-32" rx="9" ry="6.5" fill="#ff8f5e" />
      <circle cx="26" cy="-34" r="1.3" fill="#8f1f22" />
      {sleep
        ? <path d="M7 -38 q4 3 8 0" stroke="#1a1030" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        : <><circle cx="11" cy="-40" r="4.6" fill="#fff" /><circle cx="12.500" cy="-40" r="2.4" fill="#1a1030" /><circle cx="13.300" cy="-41" r=".8" fill="#fff" /></>}
      <path d="M17 -28 q4 3 9 0" stroke="#8f1f22" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {fire && <g transform="translate(31 -34) rotate(80)"><Flame x={0} y={0} s={0.55} /></g>}
    </g>
  )
}

// The head and neck of the mother dragon. Looks to the right.
export function DragonHead({ x, y, s = 1, flip, kind }: P & { flip?: boolean; kind?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-24 -6 Q-90 10 -120 110 L-50 110 Q-40 50 6 30Z" fill="#a82a2a" />
      <path d="M-40 34 Q-70 60 -84 110 L-50 110 Q-40 60 -10 34Z" fill="#f0b04f" opacity=".85" />
      <path d="M-22 -26 L-56 -62 L-4 -32Z M0 -32 L-14 -70 L18 -30Z" fill="#ffd45c" />
      <ellipse cx="0" cy="0" rx="42" ry="34" fill="#c2382f" />
      <path d="M14 -22 Q70 -26 86 -6 Q92 12 72 18 Q40 26 10 22Z" fill="#c2382f" />
      <path d="M22 14 Q50 22 78 12" stroke="#7a1418" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {!kind && <path d="M30 16 l4 8 l4 -7 M46 18 l4 8 l4 -8 M62 16 l4 7 l4 -8" fill="#fff" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />}
      <ellipse cx="78" cy="-6" rx="3" ry="4" fill="#7a1418" />
      {[0, 1, 2].map((i) => <circle key={i} className="hx-smoke" style={{ animationDelay: `${i * 1.1}s` }} cx="82" cy="-14" r={6 + i * 2} fill="#b9b3cc" opacity=".7" />)}
      <circle cx="12" cy="-10" r="20" fill="#ffe14d" opacity=".2" />
      <ellipse cx="12" cy="-10" rx="11" ry="13" fill="#ffe14d" />
      {kind
        ? <><circle cx="14" cy="-9" r="6" fill="#1a1030" /><circle cx="16" cy="-12" r="2" fill="#fff" /></>
        : <><ellipse cx="14" cy="-10" rx="3" ry="10" fill="#1a1030" /><path d="M-4 -28 L28 -22" stroke="#7a1418" strokeWidth="5" strokeLinecap="round" /></>}
    </g>
  )
}

// A whole dragon in the air, seen from the side. Flies to the right. With
// one colour (c) it is a shadow.
export function DragonFly({ x, y, s = 1, flip, c }: P & { flip?: boolean; c?: string }) {
  const body = c ?? '#c2382f', wing = c ?? '#8f1f22', belly = c ?? '#f0b04f'
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover">
        <path d="M-4 -6 Q-36 -74 34 -70 Q18 -58 28 -46 Q10 -46 18 -30 Q4 -32 10 -8Z" fill={wing} opacity={c ? 1 : 0.8} />
        <path d="M-58 0 Q-92 -8 -106 10 l-12 -8 l4 16 l12 -2 Q-86 4 -58 8Z" fill={body} />
        <path d="M-62 0 Q-20 -18 30 -8 Q48 -6 58 -20 L72 -26 Q88 -24 86 -14 L64 -4 Q50 14 10 14 Q-34 14 -62 0Z" fill={body} />
        <path d="M-40 8 Q0 18 46 4 Q30 14 8 14 Q-20 14 -40 8Z" fill={belly} />
        <path d="M-14 -8 Q-30 -66 44 -60 Q26 -50 34 -38 Q18 -38 24 -24 Q10 -26 14 -6Z" fill={wing} />
        <path d="M64 -26 L58 -40 L72 -28Z" fill={c ?? '#ffd45c'} />
        <path d="M-10 12 l-4 12 l8 -2 M18 12 l-2 12 l8 -3" stroke={body} strokeWidth="5" fill="none" strokeLinecap="round" />
        {!c && <><circle cx="74" cy="-19" r="2.6" fill="#ffe14d" /><circle cx="74.500" cy="-19" r="1.1" fill="#1a1030" /></>}
      </g>
    </g>
  )
}

export const Egg = ({ x, y, s = 1, c = '#d8452f', dots = '#ffd45c', cracked, rot = 0 }: P & { c?: string; dots?: string; cracked?: boolean; rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <path d="M0 -50 C18 -50 24 -22 24 -12 A24 14 0 0 1 -24 -12 C-24 -22 -18 -50 0 -50Z" fill={c} />
    <path d="M-10 -42 Q-18 -30 -18 -16" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="6" cy="-34" r="4" fill={dots} /><circle cx="-8" cy="-12" r="4.5" fill={dots} /><circle cx="12" cy="-14" r="3.4" fill={dots} /><circle cx="-2" cy="-26" r="2.6" fill={dots} />
    {cracked && <path d="M-20 -28 l7 6 l6 -8 l7 9 l6 -8 l7 6 l6 -5" stroke={DARK} strokeWidth="2.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />}
  </g>
)

export const Volcano = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <ellipse cx="0" cy="-114" rx="44" ry="16" fill="#ff8a2b" opacity=".35" />
    <path d="M-130 0 L-34 -112 Q0 -124 34 -112 L130 0Z" fill="#2a1424" />
    <path d="M-34 -112 Q0 -124 34 -112 Q20 -100 0 -104 Q-20 -100 -34 -112Z" fill="#ffb02e" />
    <path d="M-12 -104 Q-22 -70 -6 -52 Q4 -40 -8 -10" stroke="#ff6a2b" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M16 -104 Q30 -80 24 -60" stroke="#ff8a2b" strokeWidth="5" fill="none" strokeLinecap="round" />
  </g>
)

export const Stone = ({ x, y, s = 1, c = '#4a4458' }: P & { c?: string }) => (
  <g transform={at(x, y, s)}>
    <ellipse rx="22" ry="9" fill={c} /><ellipse cx="-3" cy="-3" rx="15" ry="4.500" fill="#fff" opacity=".14" />
  </g>
)

// A small fire of sticks.
export const Campfire = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <circle cy="-16" r="34" fill="#ff8a2b" opacity=".14" />
    <path d="M-20 2 L16 -8 M-16 -8 L20 2" stroke="#7a4b2b" strokeWidth="6" strokeLinecap="round" />
    <Flame x={0} y={-2} s={0.9} /><Flame x={-10} y={0} s={0.5} d={0.2} />
  </g>
)

// ---- ghosts and the castle -------------------------------------------------

export function Ghost({ x, y, s = 1, flip, mood, hat, d = 0 }: P & { flip?: boolean; mood?: 'sad' | 'stern' | 'boo' | 'glad'; hat?: boolean; d?: number }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover" style={{ animationDelay: `${d}s` }}>
        <circle cy="-14" r="32" fill="#fff" opacity=".05" />
        <ellipse cx="-20" cy="-12" rx="6" ry="4" fill="#f3f0ff" transform="rotate(-30 -20 -12)" /><ellipse cx="20" cy="-12" rx="6" ry="4" fill="#f3f0ff" transform="rotate(30 20 -12)" />
        <path d="M-18 -8 Q-18 -42 0 -42 Q18 -42 18 -8 L18 14 Q13 7 9 14 Q4 21 0 14 Q-4 7 -9 14 Q-13 21 -18 14Z" fill="#f3f0ff" />
        <ellipse cx="-6" cy="-22" rx="3" ry="4.6" fill="#1a1030" /><ellipse cx="6" cy="-22" rx="3" ry="4.6" fill="#1a1030" />
        {mood === 'stern' && <path d="M-11 -31 L-2 -27 M11 -31 L2 -27" stroke="#1a1030" strokeWidth="2.2" strokeLinecap="round" />}
        {mood === 'sad' && <><path d="M-5 -8 q5 -5 10 0" stroke="#1a1030" strokeWidth="1.800" fill="none" strokeLinecap="round" /><path d="M-9 -16 q-2 6 0 9 M9 -16 q2 6 0 9" stroke="#57b8ff" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>}
        {mood === 'boo' && <ellipse cx="0" cy="-8" rx="5" ry="6.5" fill="#1a1030" />}
        {mood === 'glad' && <path d="M-6 -11 q6 7 12 0z" fill="#1a1030" />}
        {(!mood || mood === 'stern') && <path d="M-4 -9 h8" stroke="#1a1030" strokeWidth="1.8" strokeLinecap="round" />}
        {hat && <g transform="rotate(-10 0 -40)"><Hat x={0} y={-39} s={0.62} /></g>}
      </g>
    </g>
  )
}

export function Castle({ x, y, s = 1 }: P) {
  return (
    <g transform={at(x, y, s)}>
      <g fill="#1f1640">
        <rect x="-70" y="-80" width="36" height="80" /><path d="M-78 -80 L-52 -124 L-26 -80Z" />
        <rect x="-36" y="-50" width="68" height="50" />
        {[-36, -18, 0, 18].map((bx) => <rect key={bx} x={bx} y="-59" width="10" height="10" />)}
        <rect x="30" y="-104" width="34" height="104" /><path d="M22 -104 L47 -152 L72 -104Z" />
      </g>
      <path d="M47 -152 V-168 L62 -162 L47 -156" fill="#ff6fae" stroke="#ff6fae" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-57 -52 a5 5 0 0 1 10 0 v12 h-10z" fill="#ffd45c" /><path d="M42 -80 a5 5 0 0 1 10 0 v13 h-10z" fill="#ffd45c" />
      <path d="M43 -44 a4 4 0 0 1 8 0 v10 h-8z M-56 -22 a4 4 0 0 1 8 0 v10 h-8z" fill="#0b0618" />
      <path d="M-11 0 v-22 a11 11 0 0 1 22 0 v22z" fill="#0b0618" />
    </g>
  )
}

export function Armour({ x, y, s = 1, alive, flip }: P & { alive?: boolean; flip?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-23 -2 V-98" stroke="#c9a36b" strokeWidth="3" strokeLinecap="round" /><path d="M-28 -96 L-23 -112 L-18 -96Z" fill="#c9d0e0" />
      <g fill="#8f98b0">
        <rect x="-11" y="-28" width="9" height="26" rx="3" /><rect x="2" y="-28" width="9" height="26" rx="3" />
        <ellipse cx="-7" cy="-1" rx="8" ry="3.5" /><ellipse cx="8" cy="-1" rx="8" ry="3.5" />
        <path d="M-15 -58 L-22 -36 M15 -58 L20 -36" stroke="#8f98b0" strokeWidth="7" strokeLinecap="round" />
      </g>
      <path d="M-15 -60 Q0 -67 15 -60 L11 -25 H-11Z" fill="#aab3c8" /><path d="M0 -62 V-26" stroke="#7a839c" strokeWidth="2" />
      <circle cx="-15" cy="-59" r="6.5" fill="#c9d0e0" /><circle cx="15" cy="-59" r="6.500" fill="#c9d0e0" />
      <g transform={alive ? 'rotate(-16 0 -64)' : undefined}>
        <path d="M0 -88 q12 -12 16 2 q-6 -4 -10 2z" fill="#ff5f7e" />
        <path d="M-10 -63 V-76 Q0 -91 10 -76 V-63Z" fill="#aab3c8" />
        <rect x="-8" y="-77" width="16" height="5" rx="1.5" fill="#1a1030" />
        {alive && <><circle cx="-3.500" cy="-74.500" r="1.800" fill="#ffe14d" /><circle cx="3.500" cy="-74.500" r="1.800" fill="#ffe14d" /></>}
        <path d="M-6 -68 h12 M-6 -65 h12" stroke="#7a839c" strokeWidth="1.2" />
      </g>
    </g>
  )
}

// ---- snow and ice ----------------------------------------------------------

export const Snowfall = ({ n = 26 }: { n?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} className="hx-twinkle" style={{ animationDelay: `${(i % 5) * 0.5}s` }}
        cx={(i * 97 + 31) % 396 + 2} cy={(i * 53 + 17) % 190 + 4} r={i % 3 === 0 ? 2.6 : 1.7} fill="#fff" opacity=".9" />
    ))}
  </>
)

// A fir tree with snow on it.
export const Pine = ({ x, y = 172, s = 1 }: { x: number; y?: number; s?: number }) => (
  <g transform={at(x, y, s)}>
    <rect x="-4" y="-14" width="8" height="14" fill="#2a1a30" />
    <path d="M-30 -12 L0 -52 L30 -12Z M-24 -38 L0 -74 L24 -38Z M-17 -62 L0 -92 L17 -62Z" fill="#17304a" />
    <path d="M-17 -62 L0 -92 L17 -62 Q8 -70 0 -64 Q-8 -70 -17 -62Z M-24 -38 L-12 -56 Q-4 -48 0 -52 Q6 -46 13 -55 L24 -38 Q12 -48 0 -40 Q-12 -48 -24 -38Z M-30 -12 L-17 -30 Q-8 -22 0 -27 Q8 -22 18 -29 L30 -12 Q15 -22 0 -14 Q-15 -22 -30 -12Z" fill="#eaf6ff" />
  </g>
)

export function Snowman({ x, y, s = 1, angry, flip, ball }: P & { angry?: boolean; flip?: boolean; ball?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-14 -34 L-34 -50 l-4 -8 M-34 -50 l-9 0 M14 -34 L34 -52" stroke="#5a3d2b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cy="-16" r="19" fill="#eaf6ff" /><circle cy="-42" r="14" fill="#f4fbff" /><circle cy="-62" r="10.5" fill="#fff" />
      <path d="M-13 -24 A19 19 0 0 0 13 -2" stroke="#b9dcf5" strokeWidth="4" fill="none" opacity=".7" />
      <circle cx="-3" cy="-65" r="1.9" fill="#1a1030" /><circle cx="5" cy="-65" r="1.9" fill="#1a1030" />
      {angry && <path d="M-7 -70 L-1 -67.500 M9 -70 L3 -67.500" stroke="#1a1030" strokeWidth="1.800" strokeLinecap="round" />}
      <path d="M2 -62 L16 -59 L2 -57Z" fill="#8fd3ff" />
      <path d="M-4 -55 q5 -3 9 0" stroke="#1a1030" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="1" cy="-46" r="1.8" fill="#1a1030" /><circle cx="1" cy="-38" r="1.800" fill="#1a1030" />
      {ball && <circle cx="37" cy="-58" r="8" fill="#fff" stroke="#b9dcf5" strokeWidth="1.5" />}
    </g>
  )
}

// A row of icicles hanging down from y.
export const Icicles = ({ x, y, n = 5, w = 12, len = 40 }: { x: number; y: number; n?: number; w?: number; len?: number }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const l = len * (0.65 + ((i * 7) % 5) * 0.09), ix = x + i * w
      return <g key={i}><path d={`M${ix} ${y} h${w - 2} L${ix + (w - 2) / 2} ${y + l}Z`} fill="#bfe6ff" /><path d={`M${ix + 2} ${y} l${(w - 2) / 2 - 2} ${l * 0.8}`} stroke="#fff" strokeWidth="1.500" opacity=".8" /></g>
    })}
  </g>
)

export function IcePalace({ x, y, s = 1 }: P) {
  const spire = (sx: number, w: number, h: number, c: string) => <path key={sx} d={`M${sx - w} 0 L${sx - w * 0.7} ${-h * 0.72} L${sx} ${-h} L${sx + w * 0.7} ${-h * 0.72} L${sx + w} 0Z`} fill={c} />
  return (
    <g transform={at(x, y, s)}>
      <ellipse cy="-60" rx="110" ry="80" fill="#8fd3ff" opacity=".12" />
      {spire(-58, 16, 84, '#6fb6e8')}{spire(58, 16, 96, '#6fb6e8')}{spire(-30, 18, 120, '#8fd3ff')}{spire(30, 18, 110, '#8fd3ff')}{spire(0, 24, 150, '#bfe6ff')}
      <path d="M-76 0 V-34 L-60 -44 L60 -44 L76 -34 V0Z" fill="#a9dcff" />
      <path d="M-6 -150 L0 -110 L-14 -40 M-36 -116 L-34 -60 M24 -106 L30 -50" stroke="#fff" strokeWidth="2" opacity=".7" fill="none" />
      <path d="M-13 0 v-24 a13 13 0 0 1 26 0 v24z" fill="#16335c" />
      <path d="M-8 -84 a4 4 0 0 1 8 0 v10 h-8z M24 -74 a4 4 0 0 1 8 0 v10 h-8z" fill="#fff6c9" />
      <Spark x={-30} y={-120} s={0.5} c="#fff" /><Spark x={58} y={-96} s={0.45} c="#fff" /><Spark x={0} y={-150} s={0.6} c="#fff" />
    </g>
  )
}

// A mug or a jug with something warm in it.
export const Mug = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    {[0, 1].map((i) => <circle key={i} className="hx-smoke" style={{ animationDelay: `${i * 1.4}s` }} cx={-2 + i * 5} cy="-26" r="4" fill="#fff" opacity=".7" />)}
    <path d="M10 -16 q10 0 10 7 q0 7 -10 6" stroke="#ff6fae" strokeWidth="3.500" fill="none" />
    <path d="M-11 -20 h22 v15 a5 5 0 0 1 -5 5 h-12 a5 5 0 0 1 -5 -5z" fill="#ff6fae" /><ellipse cy="-20" rx="11" ry="3" fill="#6b3a1f" />
  </g>
)

// ---- the clock -------------------------------------------------------------

// A tall clock. h and m are the angles of the hands in degrees.
export function Clock({ x, y, s = 1, h = 300, m = 60, back }: P & { h?: number; m?: number; back?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M-22 0 V-112 Q0 -136 22 -112 V0Z" fill="#6b4226" stroke="#3d2414" strokeWidth="2" />
      <rect x="-26" y="-6" width="52" height="8" rx="2" fill="#3d2414" />
      <rect x="-13" y="-66" width="26" height="54" rx="4" fill="#2a180d" />
      <g className="hx-buck"><path d="M0 -64 V-28" stroke="#ffd45c" strokeWidth="2" /><circle cy="-26" r="7" fill="#ffd45c" /></g>
      <circle cy="-94" r="17" fill="#f6ecd6" stroke="#ffd45c" strokeWidth="2.500" />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M0 -108 v4" transform={`rotate(${a} 0 -94)`} stroke="#3d2414" strokeWidth="2" />)}
      <path d="M0 -94 V-104" transform={`rotate(${h} 0 -94)`} stroke="#3d2414" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 -94 V-107" transform={`rotate(${m} 0 -94)`} stroke="#3d2414" strokeWidth="2" strokeLinecap="round" />
      <circle cy="-94" r="2" fill="#3d2414" />
      {back && <g fill="none" stroke="#9dff7a" strokeWidth="3" strokeLinecap="round"><path d="M-30 -94 A30 30 0 0 1 22 -116" /><path d="M-36 -102 L-30 -92 L-22 -100" strokeLinejoin="round" /></g>}
    </g>
  )
}

// A wheel of the clock. dir -1 turns it the other way.
export function Gear({ x, y, r, c = '#c9952f', dir = 1, teeth = 10 }: { x: number; y: number; r: number; c?: string; dir?: number; teeth?: number }) {
  return (
    <g transform={at(x, y)}>
      <g className={dir > 0 ? 'hx-spin' : 'hx-spin rev'}>
        {Array.from({ length: teeth }, (_, i) => <rect key={i} x={-r * 0.13} y={-r * 1.16} width={r * 0.26} height={r * 0.3} rx="1.5" fill={c} transform={`rotate(${(i * 360) / teeth})`} />)}
        <circle r={r} fill={c} /><circle r={r * 0.72} fill="#000" opacity=".18" /><circle r={r * 0.24} fill="#2a180d" />
        {[0, 60, 120].map((a) => <path key={a} d={`M${-r * 0.7} 0 H${r * 0.7}`} transform={`rotate(${a})`} stroke={c} strokeWidth={r * 0.14} />)}
      </g>
    </g>
  )
}

export const Key = ({ x, y, s = 1, rot = 0 }: P & { rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <circle r="22" fill="#ffd45c" opacity=".18" />
    <circle cx="-12" cy="0" r="8" fill="none" stroke="#ffd45c" strokeWidth="4.500" /><path d="M-4 0 H20 M12 0 v8 M19 0 v6" stroke="#ffd45c" strokeWidth="4.500" strokeLinecap="round" />
  </g>
)

export function Frog({ x, y, s = 1, flip, d = 0 }: P & { flip?: boolean; d?: number }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover" style={{ animationDelay: `${d}s`, animationDuration: '1.1s' }}>
        <path d="M-12 0 q-8 -2 -8 -8 M12 0 q8 -2 8 -8" stroke="#3c8d3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cy="-8" rx="13" ry="9" fill="#5fbf4f" /><ellipse cy="-5" rx="8" ry="5" fill="#b9f09a" />
        <circle cx="-6" cy="-17" r="5" fill="#5fbf4f" /><circle cx="6" cy="-17" r="5" fill="#5fbf4f" />
        <circle cx="-6" cy="-18" r="2.6" fill="#fff" /><circle cx="6" cy="-18" r="2.6" fill="#fff" /><circle cx="-5.500" cy="-18" r="1.200" fill={DARK} /><circle cx="6.500" cy="-18" r="1.200" fill={DARK} />
        <path d="M-6 -9 q6 4 12 0" stroke="#2f6b2f" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>
    </g>
  )
}

// ---- the sea ---------------------------------------------------------------

// Light that falls into the water from above.
export const Rays = () => (
  <g fill="#bfe9ff" opacity=".09">
    <path d="M60 0 L110 0 L60 200 L-20 200Z" /><path d="M170 0 L230 0 L250 200 L150 200Z" /><path d="M300 0 L340 0 L420 200 L330 200Z" />
  </g>
)

export const SeaFloor = ({ c = '#0a2a3a', y = 176 }: { c?: string; y?: number }) => (
  <path d={`M0 ${y} Q60 ${y - 12} 130 ${y - 4} T270 ${y - 6} T400 ${y - 10} V200 H0Z`} fill={c} />
)

export const Seaweed = ({ x, y = 190, h = 80, c = '#2f9a5a', d = 0 }: { x: number; y?: number; h?: number; c?: string; d?: number }) => (
  <g transform={at(x, y)}>
    <path className="hx-flame" style={{ animationDelay: `${d}s`, animationDuration: '2.2s' }}
      d={`M0 0 Q-14 ${-h * 0.25} 0 ${-h * 0.5} Q14 ${-h * 0.75} 0 ${-h}`} stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />
  </g>
)

export function Fish({ x, y, s = 1, c = '#ffa53b', flip, d = 0 }: P & { c?: string; flip?: boolean; d?: number }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover" style={{ animationDelay: `${d}s` }}>
        <path d="M-10 0 L-22 -8 L-22 8Z" fill={c} /><ellipse rx="13" ry="7.500" fill={c} />
        <path d="M-2 -7 q4 -6 8 -1z" fill={c} /><circle cx="7" cy="-2" r="2" fill="#fff" /><circle cx="7.500" cy="-2" r="1" fill={DARK} />
      </g>
    </g>
  )
}

export const Bubble = ({ x, y, r = 8, d = 0 }: { x: number; y: number; r?: number; d?: number }) => (
  <g className="hx-hover" style={{ animationDelay: `${d}s` }}>
    <circle cx={x} cy={y} r={r} fill="#bfe9ff" fillOpacity=".14" stroke="#e6f6ff" strokeWidth="1.500" strokeOpacity=".8" />
    <path d={`M${x - r * 0.5} ${y - r * 0.2} A${r * 0.6} ${r * 0.6} 0 0 1 ${x} ${y - r * 0.62}`} stroke="#fff" strokeWidth="1.500" fill="none" strokeLinecap="round" />
  </g>
)

export function Octopus({ x, y, s = 1, clap }: P & { clap?: boolean }) {
  const arms = ['M-22 6 Q-52 8 -58 -18 Q-60 -30 -50 -30', 'M-16 14 Q-40 34 -62 22 Q-72 16 -68 8', 'M-8 18 Q-18 46 -40 50 Q-50 50 -50 42', 'M-2 20 Q-2 46 -14 60',
    'M22 6 Q52 8 58 -18 Q60 -30 50 -30', 'M16 14 Q40 34 62 22 Q72 16 68 8', 'M8 18 Q18 46 40 50 Q50 50 50 42', 'M2 20 Q4 46 16 60']
  return (
    <g transform={at(x, y, s)}>
      <g className="hx-hover">
        {arms.map((a, i) => <path key={i} className={clap && (i === 0 || i === 4) ? 'hx-buck' : undefined} d={a} stroke={i % 2 ? '#b85fd0' : '#c86bd9'} strokeWidth="9" fill="none" strokeLinecap="round" />)}
        <path d="M-30 8 Q-36 -44 0 -46 Q36 -44 30 8 Q0 26 -30 8Z" fill="#d07ae0" />
        <ellipse cx="-10" cy="-30" rx="8" ry="5" fill="#fff" opacity=".2" />
        <circle cx="-11" cy="-10" r="8.500" fill="#fff" /><circle cx="11" cy="-10" r="8.500" fill="#fff" /><circle cx="-9" cy="-9" r="4" fill={DARK} /><circle cx="13" cy="-9" r="4" fill={DARK} />
        <path d="M-8 6 q8 8 16 0" stroke="#7a2f8f" strokeWidth="2.400" fill="none" strokeLinecap="round" />
        <circle cx="-20" cy="2" r="3.500" fill="#ff8fc7" opacity=".7" /><circle cx="20" cy="2" r="3.500" fill="#ff8fc7" opacity=".7" />
      </g>
    </g>
  )
}

export const Shell = ({ x, y, s = 1, c = '#ffc4e1', glow }: P & { c?: string; glow?: boolean }) => (
  <g transform={at(x, y, s)}>
    {glow && <circle cy="-12" r="24" fill="#ffe14d" opacity=".25" />}
    <path d="M0 0 L-8 -3 Q-20 -10 -16 -22 Q-8 -32 0 -30 Q8 -32 16 -22 Q20 -10 8 -3Z" fill={c} />
    <path d="M0 -2 L-12 -18 M0 -2 L-5 -27 M0 -2 L5 -27 M0 -2 L12 -18" stroke="#000" strokeOpacity=".18" strokeWidth="1.600" strokeLinecap="round" />
    <path d="M-6 0 h12 v4 h-12z" fill={c} />
  </g>
)

// A sunken ship.
export const Wreck = ({ x, y, s = 1 }: P) => (
  <g transform={`${at(x, y, s)} rotate(-9)`}>
    <path d="M-10 -40 V-112 M-10 -104 L40 -84 L-10 -70" stroke="#3d2a1f" strokeWidth="5" fill="#5a4a3a" fillOpacity=".5" strokeLinejoin="round" />
    <path d="M-90 -40 Q-80 0 -50 4 H50 Q84 0 100 -44Z" fill="#3d2a1f" />
    <path d="M-86 -32 H96 M-78 -18 H88" stroke="#2a1c14" strokeWidth="2" />
    <circle cx="-30" cy="-22" r="7" fill="#ffd45c" opacity=".8" /><circle cx="10" cy="-22" r="7" fill="#0a1a2a" /><circle cx="50" cy="-24" r="7" fill="#0a1a2a" />
    <path d="M20 4 l10 -14 l12 14z" fill="#0a1a2a" />
  </g>
)

// Zeeheks Wierelda: hair of seaweed and the tail of a fish. Looks to the right.
export function SeaWitch({ x, y, s = 1, flip, sing }: P & { flip?: boolean; sing?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover">
        <path d="M-8 -72 Q-30 -84 -24 -108 M-2 -76 Q-14 -98 -2 -116 M6 -74 Q18 -98 8 -112 M-10 -66 Q-34 -62 -36 -40 M-8 -60 Q-22 -48 -20 -30" stroke="#2f9a5a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M-10 -30 Q-22 -2 2 14 Q18 22 30 12 l12 12 l2 -26 l-18 4 Q12 4 12 -30Z" fill="#7a4be0" />
        <path d="M-4 -10 q8 4 14 0 M0 2 q8 4 14 0" stroke="#a77bff" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M-10 -30 Q-13 -52 0 -54 Q13 -52 12 -30Z" fill="#1f6f80" />
        <path d="M8 -46 L28 -56" stroke="#7fe0c8" strokeWidth="6" strokeLinecap="round" />
        <path d="M27 -56 L40 -80 M40 -80 l-7 -6 M40 -80 l1 -10 M40 -80 l8 -4" stroke="#ff8a7a" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="0" cy="-64" r="12" fill="#7fe0c8" /><path d="M10 -66 L23 -61 L10 -58Z" fill="#5cc4aa" />
        <circle cx="4" cy="-67" r="1.900" fill="#1a1030" />
        {sing
          ? <ellipse cx="6" cy="-57" rx="3.4" ry="4.4" fill="#1a1030" />
          : <><path d="M-1 -72 l9 3" stroke="#1a1030" strokeWidth="1.800" strokeLinecap="round" /><path d="M1 -56 q4 -3 8 0" stroke="#1a1030" strokeWidth="1.800" fill="none" strokeLinecap="round" /></>}
        <path d="M-10 -73 L-7 -82 L-3 -75 L1 -84 L5 -75 L9 -82 L11 -73Z" fill="#ffd45c" />
      </g>
    </g>
  )
}

// A whirlpool.
export const Whirl = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <g className="hx-spin" style={{ animationDuration: '3s' }} fill="none" stroke="#bfe9ff" strokeLinecap="round">
      <path d="M0 0 Q10 -10 0 -16 Q-18 -22 -22 -2 Q-22 22 6 26 Q34 24 34 -6 Q30 -40 -6 -42" strokeWidth="3.500" opacity=".85" />
      <path d="M-4 6 Q-10 12 -2 14 Q14 14 16 -2" strokeWidth="2.500" opacity=".6" />
    </g>
  </g>
)

// A note of music.
export const Note = ({ x, y, s = 1, c = '#fff', d = 0 }: P & { c?: string; d?: number }) => (
  <g transform={at(x, y, s)}>
    <g className="hx-hover" style={{ animationDelay: `${d}s` }}>
      <ellipse cx="-3" cy="6" rx="5" ry="3.800" fill={c} transform="rotate(-20 -3 6)" /><path d="M1.500 5 V-12 q6 0 8 6" stroke={c} strokeWidth="2.200" fill="none" strokeLinecap="round" />
    </g>
  </g>
)

// ---- the cake --------------------------------------------------------------

// A pink cake of three layers. As a monster it has eyes and a big mouth.
export function Cake({ x, y, s = 1, monster, glad, candles = 0, lit = 0 }: P & { monster?: boolean; glad?: boolean; candles?: number; lit?: number }) {
  const drip = (w: number, yy: number) => <path d={`M${-w} ${yy} H${w} v5 q-${w * 0.14} 8 -${w * 0.28} 0 q-${w * 0.18} 10 -${w * 0.36} 0 q-${w * 0.2} 7 -${w * 0.4} 0 q-${w * 0.16} 9 -${w * 0.32} 0 q-${w * 0.2} 8 -${w * 0.64} 0z`} fill="#fff" />
  return (
    <g transform={at(x, y, s)}>
      {monster && <><path d="M-40 -20 Q-62 -30 -58 -48" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M40 -20 Q62 -30 60 -50" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" /></>}
      <rect x="-42" y="-28" width="84" height="28" rx="6" fill="#ff8fc7" />
      <rect x="-32" y="-52" width="64" height="26" rx="6" fill="#ffb8dd" />
      <rect x="-22" y="-72" width="44" height="22" rx="6" fill="#ff8fc7" />
      {drip(42, -28)}{drip(32, -52)}{drip(22, -72)}
      {Array.from({ length: candles }, (_, i) => {
        const cx = candles === 1 ? 0 : -15 + (i * 30) / (candles - 1)
        return <g key={i}><rect x={cx - 2} y="-86" width="4" height="14" rx="1.500" fill={['#4fb4ff', '#ffe14d', '#5fdc8a', '#a77bff'][i % 4]} />{i < lit && <Flame x={cx} y={-86} s={0.3} d={i * 0.15} />}</g>
      })}
      {candles === 0 && <><circle cy="-78" r="6.500" fill="#e0304f" /><path d="M0 -84 q3 -8 8 -8" stroke="#3c8d3a" strokeWidth="1.800" fill="none" strokeLinecap="round" /></>}
      {(monster || glad) && (
        <>
          <circle cx="-12" cy="-40" r="6" fill="#4a2a1a" /><circle cx="12" cy="-40" r="6" fill="#4a2a1a" /><circle cx="-10" cy="-42" r="1.900" fill="#fff" /><circle cx="14" cy="-42" r="1.900" fill="#fff" />
          {monster && <path d="M-20 -50 L-6 -46 M20 -50 L6 -46" stroke="#4a2a1a" strokeWidth="2.500" strokeLinecap="round" />}
        </>
      )}
      {monster && <><path d="M-26 -18 Q0 -26 26 -18 Q22 -2 0 -2 Q-22 -2 -26 -18Z" fill="#4a1030" /><path d="M-22 -18 l5 7 l5 -8 l5 8 l5 -9 l5 9 l5 -8 l5 8 l5 -7" stroke="#fff" strokeWidth="2.500" fill="#fff" strokeLinejoin="round" /></>}
      {glad && <path d="M-14 -16 q14 12 28 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />}
    </g>
  )
}

export const MiniCake = ({ x, y, s = 1, c = '#ffa53b', top = '#fff' }: P & { c?: string; top?: string }) => (
  <g transform={at(x, y, s)}>
    <ellipse cy="0" rx="20" ry="4" fill="#d9d2ff" />
    <path d="M-15 -1 V-17 H15 V-1 Q0 4 -15 -1Z" fill={c} /><ellipse cy="-17" rx="15" ry="4.500" fill={top} /><circle cy="-21" r="3.400" fill="#e0304f" />
  </g>
)

export const Splat = ({ x, y, s = 1, c = '#fff' }: P & { c?: string }) => (
  <path transform={at(x, y, s)} d="M0 -12 Q8 -14 8 -6 Q18 -6 14 2 Q20 10 10 10 Q6 18 -2 12 Q-12 16 -12 6 Q-20 2 -12 -4 Q-12 -14 0 -12Z" fill={c} />
)

export const Oven = ({ x, y, s = 1, open }: P & { open?: boolean }) => (
  <g transform={at(x, y, s)}>
    <rect x="-36" y="-70" width="72" height="70" rx="6" fill="#3a3550" stroke="#5b5478" strokeWidth="2" />
    <path d="M-10 -70 V-96 h14 V-70" fill="#3a3550" />
    <rect x="-27" y="-52" width="54" height="40" rx="5" fill={open ? '#ffb02e' : '#1a0f2a'} />
    {open && <path d="M-27 -12 L-40 6 H40 L27 -12Z" fill="#5b5478" />}
    <circle cx="-18" cy="-61" r="3" fill="#ff6fae" /><circle cx="0" cy="-61" r="3" fill="#ffd45c" /><circle cx="18" cy="-61" r="3" fill="#5fdc8a" />
  </g>
)

// The inside of a tent in stripes.
export const TentWall = () => (
  <>
    <rect width="400" height="200" fill="#3a1f5a" />
    {[-1, 1, 3, 5, 7, 9].map((i) => <path key={i} d={`M200 -60 L${i * 50 - 50} 200 L${i * 50} 200Z`} fill="#5a2f7e" />)}
    <rect y="174" width="400" height="26" fill="#1f2a1a" />
  </>
)

// The tent from the outside, with a flag.
export const Tent = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <circle cy="-30" r="50" fill="#ffd45c" opacity=".12" />
    <path d="M-40 0 V-30 L0 -66 L40 -30 V0Z" fill="#ff8fc7" /><path d="M-40 -30 L0 -66 L-14 -30 V0 H-40Z M12 -30 L0 -66 L40 -30 V0 H26 V-30Z" fill="#e04b8f" opacity=".55" />
    <path d="M-7 0 V-22 a7 7 0 0 1 14 0 V0Z" fill="#ffd45c" /><path d="M0 -66 V-84 l12 5 l-12 5" stroke="#ffd45c" strokeWidth="2" fill="#ffd45c" strokeLinejoin="round" />
  </g>
)

// The golden ladle, the prize.
export const Ladle = ({ x, y, s = 1, rot = 0 }: P & { rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <circle cy="14" r="30" fill="#ffd45c" opacity=".2" />
    <path d="M0 -28 V10" stroke="#ffd45c" strokeWidth="5" strokeLinecap="round" /><path d="M-13 10 H13 Q13 26 0 26 Q-13 26 -13 10Z" fill="#ffd45c" stroke="#c9952f" strokeWidth="1.500" />
    <Spark x={14} y={-18} s={0.5} c="#fff" />
  </g>
)

// A table seen from the side.
export const Table = ({ x, y, w = 140, h = 36 }: { x: number; y: number; w?: number; h?: number }) => (
  <g>
    <rect x={x} y={y - h} width={w} height="9" rx="3" fill="#6b4226" />
    <path d={`M${x + 12} ${y - h + 9} V${y} M${x + w - 12} ${y - h + 9} V${y}`} stroke="#5a3d2b" strokeWidth="8" />
  </g>
)


// ---- the mirror ------------------------------------------------------------

// A standing mirror. What is in the glass is drawn by the children; with
// covered a sheet hangs over it.
export function Mirror({ x, y, s = 1, children, covered, tint = '#9fd8ff' }: P & { children?: ReactNode; covered?: boolean; tint?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M-22 0 L-12 -14 H12 L22 0Z" fill="#8a5a2b" />
      <ellipse cy="-62" rx="34" ry="50" fill="#c9952f" /><ellipse cy="-62" rx="28" ry="44" fill="#16284a" /><ellipse cy="-62" rx="28" ry="44" fill={tint} opacity=".28" />
      {children}
      <path d="M-18 -90 Q-8 -102 6 -102" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" />
      <circle cy="-114" r="5" fill="#ffd45c" />
      {covered && <path d="M-40 -6 Q-44 -90 -30 -110 Q0 -128 30 -110 Q44 -90 40 -6 Q30 -14 22 -4 Q12 -14 2 -4 Q-10 -14 -20 -4 Q-30 -14 -40 -6Z" fill="#e9e2ff" stroke="#b9b3cc" strokeWidth="2" />}
      {covered && <path d="M-22 -96 Q-26 -50 -20 -16 M4 -108 Q0 -60 6 -16 M26 -92 Q30 -50 24 -18" stroke="#b9b3cc" strokeWidth="2" fill="none" />}
    </g>
  )
}

// ---- the house on chicken legs ----------------------------------------------

export function HenHut({ x, y, s = 1, flip, pose = 'stand', smoke = true }: P & { flip?: boolean; pose?: 'stand' | 'run' | 'sit' | 'brake'; smoke?: boolean }) {
  const leg = (d: string, toes: string) => (
    <g stroke="#f0a92e" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeWidth="7" /><path d={toes} strokeWidth="5" />
    </g>
  )
  const lift = pose === 'sit' ? 6 : 56
  return (
    <g transform={at(x, y, s, flip)}>
      {pose === 'stand' && <>{leg('M-16 -58 L-18 -30 L-14 -2', 'M-14 -2 l14 2 M-14 -2 l12 -7 M-14 -2 l-9 3')}{leg('M16 -58 L14 -30 L18 -2', 'M18 -2 l14 2 M18 -2 l12 -7 M18 -2 l-9 3')}</>}
      {pose === 'run' && <>{leg('M-14 -58 L-40 -36 L-52 -12', 'M-52 -12 l-8 10 M-52 -12 l4 12 M-52 -12 l-14 2')}{leg('M16 -58 L40 -34 L36 -2', 'M36 -2 l15 1 M36 -2 l12 -8 M36 -2 l-9 3')}</>}
      {pose === 'brake' && <>{leg('M-12 -58 L14 -30 L40 -4', 'M40 -4 l14 -3 M40 -4 l10 -10 M40 -4 l-6 6')}{leg('M18 -58 L42 -34 L66 -8', 'M66 -8 l14 -3 M66 -8 l10 -10 M66 -8 l-6 6')}</>}
      <g transform={pose === 'run' ? `translate(0 ${-lift}) rotate(8)` : pose === 'brake' ? `translate(0 ${-lift}) rotate(-12)` : `translate(0 ${-lift})`}>
        <Hut x={0} y={0} s={0.86} smoke={smoke} />
        <path d="M-34 0 Q0 12 34 0 Q0 4 -34 0Z" fill="#e9d9b0" />
      </g>
    </g>
  )
}

export const Nest = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <path d="M-60 -10 Q-56 16 0 16 Q56 16 60 -10 Q0 4 -60 -10Z" fill="#b98a3a" />
    <path d="M-58 -8 l-12 -8 M-44 2 l-16 4 M-20 10 l-8 10 M20 10 l10 9 M44 2 l16 2 M58 -8 l12 -10 M-30 -2 l-6 -12 M30 -2 l8 -12 M0 2 l2 -12"
      stroke="#e0b860" strokeWidth="2.500" strokeLinecap="round" />
    <path d="M-54 -8 Q0 8 54 -8" stroke="#8a6220" strokeWidth="3" fill="none" />
  </g>
)

// ---- Droomland ---------------------------------------------------------------

// The ground of Droomland: clouds.
export const CloudFloor = ({ y = 176, c = '#f3e6ff' }: { y?: number; c?: string }) => (
  <g fill={c}>
    {[0, 44, 92, 140, 190, 236, 284, 330, 378].map((cx, i) => <circle key={cx} cx={cx} cy={y + (i % 2) * 5} r={30 - (i % 3) * 4} />)}
    <rect y={y + 6} width="400" height="30" />
  </g>
)

export const Pillow = ({ x, y, s = 1, c = '#ff8fc7', rot = 0 }: P & { c?: string; rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <path d="M-18 -9 Q0 -14 18 -9 Q22 0 18 9 Q0 14 -18 9 Q-22 0 -18 -9Z" fill={c} /><path d="M-12 -5 Q0 -8 10 -5" stroke="#fff" strokeOpacity=".5" strokeWidth="2.500" fill="none" strokeLinecap="round" />
  </g>
)

export const PillowTree = ({ x, y = 176, s = 1 }: { x: number; y?: number; s?: number }) => (
  <g transform={at(x, y, s)}>
    <path d="M-5 0 Q-2 -30 -4 -52 M-4 -40 L-24 -58 M-3 -46 L20 -62" stroke="#8a6bc4" strokeWidth="7" fill="none" strokeLinecap="round" />
    <Pillow x={-26} y={-64} c="#ff8fc7" rot={-20} /><Pillow x={22} y={-68} c="#8fd3ff" rot={16} /><Pillow x={-2} y={-84} c="#ffe14d" rot={-4} /><Pillow x={-4} y={-58} s={0.8} c="#b9f09a" rot={8} />
  </g>
)

// A glass jar with a light in it: a dream.
export function Jar({ x, y, s = 1, c = '#ff8fc7', children, d = 0 }: P & { c?: string; children?: ReactNode; d?: number }) {
  return (
    <g transform={at(x, y, s)}>
      <circle cy="-15" r="22" fill={c} opacity=".16" />
      <rect x="-13" y="-30" width="26" height="30" rx="7" fill="#e9e2ff" fillOpacity=".16" stroke="#d9d2ff" strokeWidth="1.800" />
      <rect x="-10" y="-36" width="20" height="7" rx="2.500" fill="#c9a36b" />
      {children ?? <g className="hx-hover" style={{ animationDelay: `${d}s`, animationDuration: '1.9s' }}><circle cy="-13" r="6" fill={c} opacity=".5" /><circle cy="-13" r="3" fill="#fff" /></g>}
      <path d="M-8 -24 v14" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

// A nightmare: small, hairy, with crooked teeth.
export function Monster({ x, y, s = 1, c = '#7a4be0', d = 0, flip }: P & { c?: string; d?: number; flip?: boolean }) {
  const n = 14
  const fur = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n, r = i % 2 ? 15 : 22
    return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r - 16).toFixed(1)}`
  }).join(' ') + 'Z'
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-buck" style={{ animationDelay: `${d}s`, animationDuration: '1.4s' }}>
        <path d="M-8 0 v6 M8 0 v6" stroke={c} strokeWidth="5" strokeLinecap="round" />
        <path d={fur} fill={c} strokeLinejoin="round" />
        <path d="M-9 -34 L-13 -44 L-4 -36Z M9 -34 L13 -44 L4 -36Z" fill="#ffd45c" />
        <circle cx="-6" cy="-21" r="5.500" fill="#fff" /><circle cx="7" cy="-22" r="4" fill="#fff" /><circle cx="-5" cy="-20" r="2.200" fill={DARK} /><circle cx="7.500" cy="-21.500" r="1.800" fill={DARK} />
        <path d="M-10 -10 Q0 -4 11 -11" stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M-6 -9 l2 5 l3 -4z M3 -8 l2.500 6 l3 -7z" fill="#fff" />
      </g>
    </g>
  )
}

// A bed that flies.
export const Bed = ({ x, y, s = 1, rot = 0 }: P & { rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <g className="hx-hover">
      <path d="M-44 6 V-30 M44 6 V-16" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" />
      <path d="M-44 -30 Q-44 -44 -34 -44 Q-24 -44 -24 -30Z" fill="#8a5a2b" />
      <rect x="-44" y="-12" width="88" height="14" rx="4" fill="#f3f0ff" />
      <path d="M-18 -14 Q10 -30 44 -16 V0 H-18Z" fill="#ff8fc7" /><path d="M-4 -19 v18 M12 -22 v21 M28 -20 v20 M-18 -8 H44" stroke="#e04b8f" strokeWidth="1.500" opacity=".7" />
      <ellipse cx="-30" cy="-15" rx="11" ry="6" fill="#fff" />
    </g>
  </g>
)

// ---- sweets --------------------------------------------------------------------

export const Lolly = ({ x, y, s = 1, c = '#ff5f7e', c2 = '#fff' }: P & { c?: string; c2?: string }) => (
  <g transform={at(x, y, s)}>
    <path d="M0 0 V-34" stroke="#f6ecd6" strokeWidth="3.500" strokeLinecap="round" />
    <circle cy="-46" r="14" fill={c} /><path d="M0 -46 q5 -6 0 -9 q-10 -2 -9 9 q2 11 13 8 q8 -4 6 -13" stroke={c2} strokeWidth="2.600" fill="none" strokeLinecap="round" />
  </g>
)

export const CandyCane = ({ x, y, s = 1, flip }: P & { flip?: boolean }) => (
  <g transform={at(x, y, s, flip)} fill="none" strokeLinecap="round">
    <path d="M0 0 V-40 a9 9 0 0 1 18 0" stroke="#fff" strokeWidth="7" /><path d="M0 0 V-40 a9 9 0 0 1 18 0" stroke="#ff4a6e" strokeWidth="7" strokeDasharray="6 7" />
  </g>
)

export function CandyHouse({ x, y, s = 1 }: P) {
  return (
    <g transform={at(x, y, s)}>
      <circle cy="-50" r="86" fill="#ff8fc7" opacity=".1" />
      <path d="M-44 0 V-52 H44 V0Z" fill="#d49a5a" stroke="#a86f35" strokeWidth="2" />
      <path d="M-44 -6 q7 -8 14 0 q7 -8 14 0 q8 -8 16 0 q8 -8 16 0 q7 -8 14 0 q7 -8 14 0 V0 H-44Z" fill="#fff" />
      <path d="M-56 -50 L0 -108 L56 -50Z" fill="#5a2f1c" />
      <path d="M-56 -50 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 L50 -56 H-50Z" fill="#fff" />
      {[[-22, -68, '#ff5f7e'], [0, -86, '#ffe14d'], [22, -68, '#5fdc8a'], [-8, -70, '#4fb4ff'], [10, -72, '#ff8fc7']].map(([cx, cy, c], i) => <circle key={i} cx={cx as number} cy={cy as number} r="4.500" fill={c as string} />)}
      <path d="M-10 0 V-26 a10 10 0 0 1 20 0 V0Z" fill="#ff6fae" stroke="#fff" strokeWidth="2.500" /><circle cx="5" cy="-14" r="2.400" fill="#ffd45c" />
      <rect x="-37" y="-40" width="17" height="17" rx="4" fill="#ffe89a" stroke="#fff" strokeWidth="2.500" /><rect x="20" y="-40" width="17" height="17" rx="4" fill="#ffe89a" stroke="#fff" strokeWidth="2.500" />
      <CandyCane x={-52} y={0} s={0.9} /><CandyCane x={52} y={0} s={0.9} flip />
    </g>
  )
}

// A gingerbread man that marches.
export function GingerMan({ x, y, s = 1, d = 0, flip }: P & { d?: number; flip?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover" style={{ animationDelay: `${d}s`, animationDuration: '.9s' }}>
        <path d="M22 0 V-54" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M22 -54 a6 6 0 0 1 12 0" stroke="#ff4a6e" strokeWidth="4" fill="none" strokeLinecap="round" />
        <g stroke="#b9743a" strokeLinecap="round" fill="none"><path d="M-7 -14 L-9 0 M7 -14 L9 0" strokeWidth="10" /><path d="M-10 -32 L-22 -26 M10 -32 L22 -30" strokeWidth="9" /></g>
        <rect x="-12" y="-40" width="24" height="28" rx="10" fill="#b9743a" /><circle cy="-50" r="12" fill="#b9743a" />
        <path d="M-12 -2 h8 M4 -2 h10 M-22 -27 l3 4 M19 -31 l3 3" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" />
        <circle cy="-32" r="2.400" fill="#ff5f7e" /><circle cy="-24" r="2.400" fill="#4fb4ff" /><circle cy="-16" r="2.400" fill="#ffe14d" />
        <circle cx="-4" cy="-52" r="1.800" fill="#fff" /><circle cx="5" cy="-52" r="1.800" fill="#fff" /><path d="M-8 -57 l6 2 M9 -57 l-6 2" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" />
        <path d="M-4 -45 q4 -2 9 0" stroke="#fff" strokeWidth="1.800" fill="none" strokeLinecap="round" />
      </g>
    </g>
  )
}

// A floor of syrup, shining.
export const Syrup = ({ y = 160 }: { y?: number }) => (
  <>
    <path d={`M0 ${y} Q50 ${y - 8} 100 ${y} T200 ${y} T300 ${y} T400 ${y} V200 H0Z`} fill="#e39a1f" />
    <path d={`M30 ${y + 14} q30 -8 60 0 M180 ${y + 22} q40 -10 80 0 M300 ${y + 12} q24 -6 50 0`} stroke="#ffd98a" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
  </>
)

// ---- cats ------------------------------------------------------------------------

// A cat that walks, seen from the side, tail up. Walks to the right.
export function WalkCat({ x, y, s = 1, c = '#07040f', flip, d = 0 }: P & { c?: string; flip?: boolean; d?: number }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover" style={{ animationDelay: `${d}s`, animationDuration: '1.2s' }}>
        <path d="M-14 -16 Q-26 -28 -18 -46" stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M-11 -8 L-13 0 M-5 -8 L-4 0 M7 -8 L6 0 M13 -8 L15 0" stroke={c} strokeWidth="4.500" strokeLinecap="round" />
        <ellipse cx="0" cy="-14" rx="17" ry="8.500" fill={c} /><circle cx="17" cy="-22" r="8.500" fill={c} />
        <path d="M10 -27 L11 -38 L17 -30Z M19 -30 L24 -38 L25 -27Z" fill={c} />
        <circle cx="19" cy="-23" r="2.400" fill="#ffe14d" /><circle cx="19" cy="-23" r="1" fill="#fff" />
      </g>
    </g>
  )
}

// A cat that sits and looks at you.
export function SitCat({ x, y, s = 1, c = '#07040f', flip, blank, glad }: P & { c?: string; flip?: boolean; blank?: boolean; glad?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M10 -4 Q30 -2 26 -20" stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-13 0 Q-16 -30 0 -32 Q16 -30 13 0Z" fill={c} /><circle cy="-38" r="12" fill={c} />
      <path d="M-11 -43 L-10 -57 L-2 -48Z M11 -43 L10 -57 L2 -48Z" fill={c} />
      {blank
        ? <><circle cx="-5" cy="-39" r="4" fill="#fff" /><circle cx="5" cy="-39" r="4" fill="#fff" /><circle cx="-5" cy="-39" r="2.500" fill="none" stroke="#b9a4ff" strokeWidth="1" /><circle cx="5" cy="-39" r="2.500" fill="none" stroke="#b9a4ff" strokeWidth="1" /></>
        : glad
          ? <path d="M-8 -39 q3 -3 6 0 M2 -39 q3 -3 6 0" stroke="#ffe14d" strokeWidth="1.800" fill="none" strokeLinecap="round" />
          : <><ellipse cx="-5" cy="-39" rx="2.600" ry="3.400" fill="#ffe14d" /><ellipse cx="5" cy="-39" rx="2.600" ry="3.400" fill="#ffe14d" /><ellipse cx="-5" cy="-39" rx=".9" ry="2.600" fill={DARK} /><ellipse cx="5" cy="-39" rx=".9" ry="2.600" fill={DARK} /></>}
      <path d="M-1.500 -34 h3 l-1.500 2z" fill="#ff8fc7" />
    </g>
  )
}

export const Cushion = ({ x, y, s = 1, c = '#ff6fae' }: P & { c?: string }) => (
  <g transform={at(x, y, s)}>
    <path d="M-30 -4 Q-34 -16 -22 -16 H22 Q34 -16 30 -4 Q34 6 22 6 H-22 Q-34 6 -30 -4Z" fill={c} />
    <path d="M-20 -10 Q0 -14 20 -10" stroke="#fff" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="-30" cy="4" r="3" fill="#ffd45c" /><circle cx="30" cy="4" r="3" fill="#ffd45c" />
  </g>
)

export const Bell = ({ x, y, s = 1, ring }: P & { ring?: boolean }) => (
  <g transform={at(x, y, s)}>
    <circle cy="-10" r="24" fill="#ffd45c" opacity=".2" />
    <g className={ring ? 'hx-buck' : undefined} style={ring ? { animationDuration: '.35s' } : undefined}>
      <path d="M-14 0 Q-13 -24 0 -24 Q13 -24 14 0Z" fill="#ffd45c" stroke="#c9952f" strokeWidth="1.500" /><rect x="-16" y="-2" width="32" height="5" rx="2.500" fill="#f0b53a" />
      <circle cy="6" r="3.600" fill="#c9952f" /><circle cy="-26" r="3" fill="none" stroke="#f0b53a" strokeWidth="2" />
    </g>
    {ring && <path d="M-22 -22 q-8 10 -2 22 M22 -22 q8 10 2 22 M-30 -26 q-10 14 -2 30 M30 -26 q10 14 2 30" stroke="#ffe89a" strokeWidth="2" fill="none" strokeLinecap="round" />}
  </g>
)

// The tail of a cat witch.
export const Tail = ({ x, y, s = 1, c = '#e08a3c', flip }: P & { c?: string; flip?: boolean }) => (
  <g transform={at(x, y, s, flip)}>
    <path className="hx-flame" style={{ animationDuration: '1.4s' }} d="M0 0 Q-26 -4 -26 -28 Q-26 -40 -18 -42" stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />
  </g>
)

// ---- as small as an ant ----------------------------------------------------------

// Grass as high as trees.
export const Grass = ({ c = '#1f5a34', c2 = '#2f7a44', y = 200 }: { c?: string; c2?: string; y?: number }) => (
  <g>
    {[[90, 150, -18], [150, 120, 12], [210, 170, -8], [262, 130, 20], [322, 160, -14], [374, 140, 10], [120, 100, 26], [296, 96, -24]].map(([bx, h, lean], i) => (
      <path key={i} d={`M${bx - 9} ${y} Q${bx + lean * 0.4} ${y - h * 0.6} ${bx + lean} ${y - h} Q${bx + lean * 0.7 + 6} ${y - h * 0.5} ${bx + 9} ${y}Z`} fill={i % 2 ? c2 : c} />
    ))}
  </g>
)

export const Dew = ({ x, y, r = 12 }: { x: number; y: number; r?: number }) => (
  <g>
    <path d={`M${x} ${y - r * 1.5} Q${x + r} ${y - r * 0.2} ${x + r} ${y} A${r} ${r} 0 0 1 ${x - r} ${y} Q${x - r} ${y - r * 0.2} ${x} ${y - r * 1.5}Z`} fill="#8fd3ff" fillOpacity=".55" stroke="#d6efff" strokeWidth="1.500" />
    <path d={`M${x - r * 0.5} ${y} A${r * 0.5} ${r * 0.5} 0 0 1 ${x - r * 0.1} ${y - r * 0.5}`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
)

export function Snail({ x, y, s = 1, flip }: P & { flip?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-40 0 Q-44 -10 -30 -10 H20 Q30 -10 34 -24 L42 -24 Q44 -4 30 0Z" fill="#e6c79a" />
      <path d="M36 -24 L34 -44 M42 -24 L46 -42" stroke="#e6c79a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="-46" r="4" fill="#fff" /><circle cx="46" cy="-44" r="4" fill="#fff" /><circle cx="35" cy="-46" r="1.800" fill={DARK} /><circle cx="47" cy="-44" r="1.800" fill={DARK} />
      <path d="M36 -12 q4 3 7 0" stroke="#8a5a2b" strokeWidth="1.600" fill="none" strokeLinecap="round" />
      <circle cx="-6" cy="-30" r="26" fill="#c77d4f" /><path d="M-6 -30 q8 -8 0 -12 q-16 -2 -16 12 q2 18 20 16 q14 -4 14 -20 q-4 -18 -24 -18" stroke="#8a4b2b" strokeWidth="3.500" fill="none" strokeLinecap="round" />
    </g>
  )
}

export const Berry = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <circle r="26" fill="#ff5f7e" opacity=".22" /><path d="M0 -24 V-12" stroke="#5a3d2b" strokeWidth="3" strokeLinecap="round" />
    <path d="M0 -20 Q14 -30 22 -20 Q12 -12 0 -20Z" fill="#5fdc8a" />
    <circle r="13" fill="#e0304f" /><circle cx="-4" cy="-4" r="4" fill="#fff" opacity=".5" />
    <Spark x={16} y={-10} s={0.45} c="#fff" />
  </g>
)

// ---- school ------------------------------------------------------------------------

export const Hoop = ({ x, y, s = 1, c = '#ffd45c' }: P & { c?: string }) => (
  <g transform={at(x, y, s)}>
    <ellipse rx="12" ry="24" fill="none" stroke={c} strokeWidth="5" /><ellipse rx="12" ry="24" fill="none" stroke="#fff" strokeWidth="1.500" opacity=".5" />
    <Spark x={0} y={-28} s={0.4} c="#fff" />
  </g>
)

export const Board = ({ x, y, w = 120, h = 60 }: { x: number; y: number; w?: number; h?: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill="#1f3a34" stroke="#8a5a2b" strokeWidth="5" />
    <g stroke="#e9f6ee" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".85">
      <path d={`M${x + 16} ${y + 18} l4 9 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1z`} />
      <path d={`M${x + 50} ${y + 16} a12 12 0 1 0 12 18 a9 9 0 0 1 -12 -18`} />
      <path d={`M${x + 78} ${y + 20} q8 -8 14 0 q6 8 14 0 M${x + 78} ${y + 36} h28`} />
    </g>
  </g>
)

// The diploma: a sheet with a red seal.
export const Scroll = ({ x, y, s = 1, rot = 0 }: P & { rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <circle r="30" fill="#ffd45c" opacity=".18" />
    <rect x="-22" y="-16" width="44" height="32" rx="3" fill="#f6ecd6" stroke="#c9a36b" strokeWidth="1.500" />
    <path d="M-14 -8 h28 M-14 -2 h28 M-14 4 h14" stroke="#c9a36b" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 11 l-3 11 l6 -4 l6 4 l-3 -11z" fill="#e0304f" /><circle cx="12" cy="8" r="6.500" fill="#e0304f" /><circle cx="12" cy="8" r="3" fill="#ffd45c" />
  </g>
)

// The witch school, on a rock.
export const SchoolRock = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <path d="M-46 0 L-36 -70 L-10 -84 L30 -78 L44 0Z" fill="#1c1436" />
    <rect x="-28" y="-124" width="52" height="44" fill="#3b2a66" /><path d="M-36 -122 L-2 -152 L32 -122Z" fill="#231942" />
    <rect x="-8" y="-164" width="12" height="18" fill="#3b2a66" /><path d="M-12 -164 L-2 -176 L8 -164Z" fill="#231942" /><circle cx="-2" cy="-154" r="3.500" fill="#ffd45c" />
    <rect x="-20" y="-112" width="11" height="13" rx="5" fill="#ffd45c" /><rect x="6" y="-112" width="11" height="13" rx="5" fill="#ffd45c" />
    <path d="M-8 -80 v-16 a6 6 0 0 1 12 0 v16z" fill="#120a24" />
  </g>
)

// ---- the Opperheks ------------------------------------------------------------------

export const Envelope = ({ x, y, s = 1, rot = 0, c = '#0b0618' }: P & { rot?: number; c?: string }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <circle r="34" fill="#ff4a3d" opacity=".14" />
    <rect x="-26" y="-17" width="52" height="34" rx="3" fill={c} stroke="#6c6978" strokeWidth="1.500" /><path d="M-26 -16 L0 4 L26 -16" stroke="#6c6978" strokeWidth="1.500" fill="none" />
    <circle cy="4" r="7" fill="#d8232f" /><circle cy="4" r="3.500" fill="#ff6a5e" />
  </g>
)

// A monster of stone above the gate.
export function Gargoyle({ x, y, s = 1, alive, flip }: P & { alive?: boolean; flip?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-8 -22 Q-34 -50 -40 -20 Q-30 -26 -28 -14 Q-20 -20 -12 -10Z M8 -22 Q34 -50 40 -20 Q30 -26 28 -14 Q20 -20 12 -10Z" fill="#5b5870" />
      <path d="M-16 0 Q-20 -26 0 -28 Q20 -26 16 0Z" fill="#7d7a8f" /><path d="M-18 0 h10 l-2 5 h-10z M8 0 h10 l2 5 h-10z" fill="#5b5870" />
      <circle cy="-36" r="13" fill="#7d7a8f" /><path d="M-11 -43 L-16 -58 L-4 -47Z M11 -43 L16 -58 L4 -47Z" fill="#7d7a8f" />
      {alive
        ? <><circle cx="-5" cy="-38" r="3.400" fill="#ffe14d" /><circle cx="5" cy="-38" r="3.400" fill="#ffe14d" /><circle cx="-5" cy="-38" r="1.300" fill={DARK} /><circle cx="5" cy="-38" r="1.300" fill={DARK} /><circle cy="-38" r="18" fill="#ffe14d" opacity=".12" /></>
        : <><circle cx="-5" cy="-38" r="2.600" fill="#4a475c" /><circle cx="5" cy="-38" r="2.600" fill="#4a475c" /></>}
      <path d="M-9 -44 L-2 -41 M9 -44 L2 -41" stroke="#4a475c" strokeWidth="2" strokeLinecap="round" />
      <path d="M-6 -29 h12 l-3 4 l-3 -3 l-3 3z" fill="#4a475c" />
    </g>
  )
}

export const Pancakes = ({ x, y, s = 1 }: P) => (
  <g transform={at(x, y, s)}>
    <ellipse cy="0" rx="36" ry="6" fill="#fff" />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cy={-6 - i * 6} rx="26" ry="5" fill="#f0c04f" stroke="#c9952f" strokeWidth="1.200" />)}
    <path d="M-18 -26 q6 10 10 2 q6 12 14 0 q6 8 12 -2 q-18 -8 -36 0z" fill="#b06bff" />
    <Star x={0} y={-44} s={0.9} />
  </g>
)

// A line of little flags.
export const Bunting = ({ y = 18 }: { y?: number }) => (
  <g>
    <path d={`M0 ${y} Q100 ${y + 26} 200 ${y + 6} T400 ${y}`} stroke="#d9d2ff" strokeWidth="1.500" fill="none" />
    {Array.from({ length: 12 }, (_, i) => {
      const fx = 16 + i * 33, fy = y + 14 - Math.abs(((i + 3) % 6) - 3) * 3
      return <path key={i} d={`M${fx - 9} ${fy} h18 l-9 16z`} fill={['#ff5f7e', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff', '#ffa53b'][i % 6]} />
    })}
  </g>
)

// Bars of a cell.
export const Bars = ({ x, y, w, h, n = 6, c = '#6c6978' }: { x: number; y: number; w: number; h: number; n?: number; c?: string }) => (
  <g stroke={c} strokeWidth="6" strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + (i * w) / (n - 1)} ${y} v${h}`} />)}
    <path d={`M${x - 6} ${y} h${w + 12} M${x - 6} ${y + h} h${w + 12}`} />
  </g>
)

// A wall of stones, for a castle or a cellar.
export const StoneWall = ({ c = '#1a1430', line = '#2b2348' }: { c?: string; line?: string }) => (
  <>
    <rect width="400" height="200" fill={c} />
    <g stroke={line} strokeWidth="2" fill="none">
      {[34, 68, 102, 136].map((yy, r) => <path key={yy} d={`M0 ${yy} H400 ${[0, 1, 2, 3, 4, 5, 6].map((i) => `M${i * 64 + (r % 2) * 32} ${yy} v-34`).join(' ')}`} />)}
    </g>
    <rect y="170" width="400" height="30" fill="#0f0a1e" />
  </>
)
