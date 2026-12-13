// The parts the drawings of the Eenhoornvallei are built from: the valley
// by day, dusk and night, unicorns, the animals of the wood, the cloud
// castle, crystals... All SVG, drawn in a viewBox of 400 by 200.
import { at } from '../heks/Parts'

type P = { x: number; y: number; s?: number }

const INK = '#3b2a5a'
export const BOW = ['#ff5f7e', '#ffa53b', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff']

// ---- the valley ---------------------------------------------------------------

export type ValeTone = 'day' | 'dusk' | 'night'
const VALE: Record<ValeTone, { sky: [string, string]; far: string; ground: string }> = {
  day: { sky: ['#6fc3ff', '#e9f8ff'], far: '#a9e6b4', ground: '#74cf84' },
  dusk: { sky: ['#5b46b8', '#ffb3d1'], far: '#8f7fd6', ground: '#4f9f74' },
  night: { sky: ['#120d44', '#46379a'], far: '#33307f', ground: '#27604f' },
}

// The sky and the grass of the valley. Without ground it is only the sky.
export function Vale({ tone = 'day', ground = true, stars = 0, sun = true }: { tone?: ValeTone; ground?: boolean; stars?: number; sun?: boolean }) {
  const v = VALE[tone]
  return (
    <>
      <defs>
        <linearGradient id={`eh-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.sky[0]} /><stop offset="1" stopColor={v.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#eh-${tone})`} />
      {Array.from({ length: stars }, (_, i) => (
        <circle key={i} className="hx-twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }}
          cx={(i * 73 + 20) % 390 + 5} cy={(i * 41 + 12) % 110 + 6} r={i % 4 === 0 ? 2.2 : 1.3} fill="#fff6c9" />
      ))}
      {sun && tone === 'day' && <><circle cx="340" cy="38" r="34" fill="#fff3a0" opacity=".4" /><circle cx="340" cy="38" r="22" fill="#ffe14d" /></>}
      {sun && tone === 'dusk' && <><circle cx="330" cy="130" r="52" fill="#ffd9a0" opacity=".35" /><circle cx="330" cy="130" r="32" fill="#ffc46b" /></>}
      {sun && tone === 'night' && <><circle cx="330" cy="42" r="38" fill="#fff3b0" opacity=".14" /><circle cx="330" cy="42" r="25" fill="#fff6c9" /></>}
      {ground && (
        <>
          <path d="M0 150 Q70 110 150 140 T290 126 T400 140 V200 H0Z" fill={v.far} />
          <path d="M0 170 Q100 154 200 166 T400 160 V200 H0Z" fill={v.ground} />
        </>
      )}
    </>
  )
}

// A rainbow of six bands; broken leaves holes in it.
export const Bow = ({ cx, cy, r, w = 8, broken, opacity = 1 }: { cx: number; cy: number; r: number; w?: number; broken?: boolean; opacity?: number }) => (
  <g fill="none" strokeWidth={w} opacity={opacity}>
    {BOW.map((c, i) => (
      <path key={c} d={`M${cx - r + i * w} ${cy} A${r - i * w} ${r - i * w} 0 0 1 ${cx + r - i * w} ${cy}`} stroke={c}
        strokeDasharray={broken ? `${70 + i * 9} ${44 - i * 3}` : undefined} strokeDashoffset={broken ? i * 23 : undefined} />
    ))}
  </g>
)

// A piece of the rainbow in one colour.
export const Shard = ({ x, y, s = 1, rot = 0, c = '#ff5f7e', fall, d = 0 }: P & { rot?: number; c?: string; fall?: boolean; d?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <g className={fall ? 'hx-hover' : undefined} style={{ animationDelay: `${d}s` }}>
      <circle r="17" fill={c} opacity=".22" />
      <path d="M-15 6 A22 22 0 0 1 15 6" stroke={c} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M-9 -1 A16 16 0 0 1 2 -5" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" opacity=".8" />
    </g>
  </g>
)

// A white cloud.
export const Puff = ({ x, y, s = 1, c = '#fff' }: P & { c?: string }) => (
  <g transform={at(x, y, s)} fill={c}>
    <circle cx="-26" cy="4" r="16" /><circle cx="-6" cy="-7" r="21" /><circle cx="20" cy="1" r="18" /><rect x="-40" y="3" width="76" height="17" rx="8.500" />
  </g>
)

// A tree with a round crown.
export const Oak = ({ x, y = 176, s = 1, c = '#3f9f5f', c2 = '#57b877', trunk = '#7a5638' }: { x: number; y?: number; s?: number; c?: string; c2?: string; trunk?: string }) => (
  <g transform={at(x, y, s)}>
    <path d="M-6 0 Q-3 -30 -5 -54 H5 Q3 -30 7 0Z" fill={trunk} /><path d="M0 -40 L24 -56" stroke={trunk} strokeWidth="5" strokeLinecap="round" />
    <circle cx="-18" cy="-62" r="22" fill={c} /><circle cx="18" cy="-64" r="24" fill={c} /><circle cx="0" cy="-82" r="26" fill={c2} /><circle cx="-4" cy="-58" r="18" fill={c2} />
  </g>
)

export const Flower = ({ x, y, s = 1, c = '#ff8fc7', wilt }: P & { c?: string; wilt?: boolean }) => (
  <g transform={at(x, y, s)}>
    {wilt
      ? <><path d="M0 0 Q-2 -12 8 -16" stroke="#8a9a5a" strokeWidth="2.500" fill="none" strokeLinecap="round" /><g transform="translate(9 -15) rotate(110)" fill="#b9a8a0"><circle cy="-5" r="3.500" /><circle cx="4.500" cy="-1.500" r="3.500" /><circle cx="-4.500" cy="-1.500" r="3.500" /><circle cx="3" cy="4" r="3.500" /><circle cx="-3" cy="4" r="3.500" /></g></>
      : <><path d="M0 0 V-16" stroke="#2f9a5a" strokeWidth="2.500" strokeLinecap="round" /><path d="M0 -6 q6 -4 8 1 q-5 2 -8 -1z" fill="#2f9a5a" /><g transform="translate(0 -19)" fill={c}><circle cy="-5.500" r="4" /><circle cx="5.200" cy="-1.700" r="4" /><circle cx="-5.200" cy="-1.700" r="4" /><circle cx="3.200" cy="4.400" r="4" /><circle cx="-3.200" cy="4.400" r="4" /><circle r="3.200" fill="#ffe14d" /></g></>}
  </g>
)

// Tufts of grass.
export const Tufts = ({ xs, y = 186, c = '#3f9f5f' }: { xs: number[]; y?: number; c?: string }) => (
  <g stroke={c} strokeWidth="3" strokeLinecap="round" fill="none">
    {xs.map((x, i) => <path key={i} d={`M${x} ${y + (i % 2) * 4} q-5 -12 -8 -22 M${x} ${y + (i % 2) * 4} q1 -16 0 -28 M${x} ${y + (i % 2) * 4} q6 -10 9 -20`} />)}
  </g>
)

// ---- unicorns -------------------------------------------------------------------

type UniProps = P & {
  flip?: boolean; body?: string; snout?: string; mane?: string[]; horn?: string
  wings?: boolean; crown?: boolean; sad?: boolean; dull?: boolean; hover?: boolean; shine?: boolean; d?: number
}

// A whole unicorn, seen from the side. dull: the horn does not shine yet.
export function Uni({ x, y, s = 1, flip, body = '#fff7fb', snout = '#ffe3ef', mane = ['#ff8fc7', '#c08bff', '#7cc8ff'], horn = '#ffd45c', wings, crown, sad, dull, hover, shine, d = 0 }: UniProps) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className={hover ? 'hx-hover' : undefined} style={{ animationDelay: `${d}s` }}>
        <path d="M-21 -31 Q-42 -32 -38 -6 Q-30 -14 -22 -20Z" fill={mane[0]} /><path d="M-23 -28 Q-36 -24 -34 -10" stroke={mane[1] ?? mane[0]} strokeWidth="3.500" fill="none" strokeLinecap="round" />
        <path d="M-14 -20 V-4 M-6 -20 V-4 M8 -20 V-4 M15 -20 V-4" stroke={body} strokeWidth="6.500" strokeLinecap="round" />
        <path d="M-14 -3 v1 M-6 -3 v1 M8 -3 v1 M15 -3 v1" stroke={mane[1] ?? mane[0]} strokeWidth="6.500" strokeLinecap="round" />
        <ellipse cx="0" cy="-27" rx="23" ry="13" fill={body} />
        {wings && <path d="M-4 -34 Q-22 -66 8 -60 Q0 -54 10 -51 Q2 -47 10 -41 Q4 -36 -4 -34Z" fill="#fff" stroke={mane[2] ?? mane[0]} strokeWidth="1.400" strokeLinejoin="round" />}
        <path d="M10 -33 L18 -53 L32 -48 L24 -22Z" fill={body} />
        <path d="M21 -61 L18 -71 L27 -64Z" fill={body} />
        {crown && <path d="M12 -64 l1 -10 l4.500 5 l3 -8 l3.500 7 l4 -5 l0 9z" fill="#ffd45c" stroke="#f0a500" strokeWidth=".8" strokeLinejoin="round" />}
        <ellipse cx="28" cy="-55" rx="11" ry="9.500" fill={body} /><ellipse cx="37.500" cy="-50" rx="7.500" ry="6" fill={snout} />
        <path d="M28 -64 L35 -84 L35 -62Z" fill={dull ? '#bdb6cf' : horn} />
        {!dull && <path d="M29.500 -68 l5 -2 M31 -74 l4 -1.500" stroke="#fff" strokeWidth="1.200" opacity=".8" />}
        <path d="M23 -64 Q7 -64 10 -45 Q3 -41 7 -29 Q15 -36 15 -45 Q21 -51 23 -64Z" fill={mane[0]} />
        <path d="M20 -59 Q12 -55 13 -45" stroke={mane[1] ?? mane[0]} strokeWidth="3.500" fill="none" strokeLinecap="round" />
        <path d="M25 -64 Q31 -61 31 -57" stroke={mane[2] ?? mane[0]} strokeWidth="3.500" fill="none" strokeLinecap="round" />
        {sad
          ? <><path d="M28.500 -55 q2.500 -2.500 5 0" stroke={INK} strokeWidth="1.600" fill="none" strokeLinecap="round" /><path d="M30 -52 q-1.500 4 0 6 q1.500 -2 0 -6z" fill="#57b8ff" /></>
          : <><circle cx="31" cy="-56" r="2" fill={INK} /><circle cx="31.700" cy="-56.700" r=".7" fill="#fff" /></>}
        <path d={sad ? 'M37 -46 q3 -2 5 0' : 'M37 -47.500 q3 2.500 5.500 0'} stroke={INK} strokeWidth="1.200" fill="none" strokeLinecap="round" />
        {shine && <g transform="translate(35 -86)"><circle r="12" fill="#fff6c9" opacity=".5" /><path className="hx-spark" d="M0 -11 L2.800 -2.800 L11 0 L2.800 2.800 L0 11 L-2.800 2.800 L-11 0 L-2.800 -2.800Z" fill="#fff" /></g>}
      </g>
    </g>
  )
}

// Colours of the unicorns that come back in the stories.
export const STIP = { body: '#ffffff', snout: '#e6f1ff', mane: ['#8fc8ff', '#c9e8ff', '#7aa8ff'] }
export const QUEEN = { body: '#fffaf0', snout: '#fff0d0', mane: ['#ffcc33', '#ff8fc7', '#c08bff'], horn: '#ffbf00' }
export const MINT = { body: '#f0fff8', snout: '#d6f7e8', mane: ['#5fdc8a', '#7ee0c3', '#4fb4ff'] }
export const LILA = { body: '#f6ecff', snout: '#ead6ff', mane: ['#c77dff', '#ff7de9', '#7d8bff'] }

// ---- the animals of the valley -----------------------------------------------

export const Bunny = ({ x, y, s = 1, flip, c = '#f3ece4' }: P & { flip?: boolean; c?: string }) => (
  <g transform={at(x, y, s, flip)}>
    <circle cx="-13" cy="-7" r="4.500" fill="#fff" />
    <ellipse cx="-2" cy="-10" rx="12" ry="10" fill={c} /><ellipse cx="6" cy="-2" rx="6.500" ry="3" fill={c} />
    <path d="M6 -26 Q2 -47 8 -47 Q13 -47 11 -26Z" fill={c} /><path d="M12 -25 Q15 -45 20 -43 Q23 -40 16 -24Z" fill={c} />
    <path d="M7.500 -30 Q6 -42 8.500 -42 Q10 -42 9.500 -30Z" fill="#ffc4dc" />
    <circle cx="10" cy="-20" r="8.500" fill={c} />
    <circle cx="13" cy="-22" r="1.500" fill={INK} /><circle cx="18" cy="-18" r="1.500" fill="#ff8fc7" />
  </g>
)

// A fox, sitting and looking at you. sad: with tears.
export function Fox({ x, y, s = 1, flip, sad }: P & { flip?: boolean; sad?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-9 -3 Q-34 -2 -31 -25 Q-22 -15 -11 -15Z" fill="#f08a3c" /><path d="M-31 -25 Q-34 -14 -26 -9 Q-25 -18 -31 -25Z" fill="#fff" />
      <path d="M-12 0 Q-14 -24 2 -26 Q15 -24 13 0Z" fill="#f08a3c" /><path d="M-3 0 Q-4 -15 3 -21 Q10 -15 9 0Z" fill="#fff" />
      <path d="M-7 -39 L-10 -55 L2 -46Z M13 -39 L17 -55 L5 -46Z" fill="#f08a3c" /><path d="M-6 -44 L-7.500 -51 L-2 -46Z M12 -44 L14 -51 L8.500 -46Z" fill={INK} />
      <path d="M-10 -36 Q3 -51 16 -36 Q12 -24 3 -19 Q-6 -24 -10 -36Z" fill="#f08a3c" />
      <path d="M-5 -30 Q3 -35 11 -30 Q8 -22 3 -19 Q-2 -22 -5 -30Z" fill="#fff" /><circle cx="3" cy="-22" r="2.100" fill={INK} />
      {sad
        ? <><path d="M-5 -36 q2.500 -2.500 5 0 M6 -36 q2.500 -2.500 5 0" stroke={INK} strokeWidth="1.600" fill="none" strokeLinecap="round" /><path d="M-3 -33 q-1.500 4 0 6 q1.500 -2 0 -6z M9 -33 q-1.500 4 0 6 q1.500 -2 0 -6z" fill="#57b8ff" /></>
        : <><circle cx="-2.500" cy="-36" r="1.700" fill={INK} /><circle cx="8.500" cy="-36" r="1.700" fill={INK} /></>}
    </g>
  )
}

export const Hedgehog = ({ x, y, s = 1, flip }: P & { flip?: boolean }) => (
  <g transform={at(x, y, s, flip)}>
    <path d="M-18 0 L-23 -8 L-17 -10 L-21 -19 L-13 -17 L-13 -26 L-6 -21 L-2 -29 L3 -22 L9 -27 L11 -18 L16 -19 L14 -10 L11 0Z" fill="#7a5638" />
    <path d="M9 0 Q8 -15 17 -13 Q27 -9 29 -3.500 Q25 0 9 0Z" fill="#e9c79a" />
    <circle cx="29" cy="-4" r="2.200" fill={INK} /><circle cx="19" cy="-8" r="1.600" fill={INK} />
    <path d="M-10 0 v2 M2 0 v2 M14 0 v2" stroke="#7a5638" strokeWidth="3" strokeLinecap="round" />
  </g>
)

export const Acorn = ({ x, y, s = 1, rot = 0 }: P & { rot?: number }) => (
  <g transform={`${at(x, y, s)} rotate(${rot})`}>
    <path d="M-6 -2 Q-6 10 0 12 Q6 10 6 -2Z" fill="#c98a4f" /><path d="M-7.500 -2 Q0 -10 7.500 -2Z" fill="#7a5638" /><path d="M0 -6 v-4" stroke="#7a5638" strokeWidth="2" strokeLinecap="round" />
  </g>
)

export const Squirrel = ({ x, y, s = 1, flip }: P & { flip?: boolean }) => (
  <g transform={at(x, y, s, flip)}>
    <path d="M-7 -2 Q-31 -5 -27 -31 Q-23 -47 -8 -41 Q-17 -35 -15 -24 Q-13 -12 -4 -8Z" fill="#c9652f" />
    <ellipse cx="0" cy="-12" rx="9" ry="12" fill="#d87a3c" /><ellipse cx="3" cy="-10" rx="5" ry="8" fill="#f6dcc0" />
    <path d="M0 -34 L-1 -43 L5 -36Z M8 -35 L11 -43 L12 -33Z" fill="#d87a3c" />
    <circle cx="5" cy="-28" r="8" fill="#d87a3c" /><circle cx="8" cy="-30" r="1.500" fill={INK} /><circle cx="12.500" cy="-26" r="1.300" fill={INK} />
    <Acorn x={10} y={-16} s={0.6} />
  </g>
)

export const Butterfly = ({ x, y, s = 1, c = '#ff8fc7', c2 = '#ffe14d', d = 0 }: P & { c?: string; c2?: string; d?: number }) => (
  <g transform={at(x, y, s)}>
    <g className="hx-flap" style={{ animationDelay: `${d}s` }}>
      <path d="M0 0 Q-18 -20 -15 -4 Q-17 9 0 2Z M0 0 Q18 -20 15 -4 Q17 9 0 2Z" fill={c} />
      <circle cx="-9" cy="-5" r="2.500" fill={c2} /><circle cx="9" cy="-5" r="2.500" fill={c2} />
    </g>
    <path d="M0 -5 V6 M0 -5 q-3 -5 -5 -5 M0 -5 q3 -5 5 -5" stroke={INK} strokeWidth="1.800" fill="none" strokeLinecap="round" />
  </g>
)

// A friendly little bat of the crystal cave.
export const Batje = ({ x, y, s = 1, d = 0 }: P & { d?: number }) => (
  <g transform={at(x, y, s)}>
    <g className="hx-flap" style={{ animationDelay: `${d}s` }} fill="#8a6bd6">
      <path d="M-3 -1 Q-13 -17 -29 -7 Q-23 -6 -21 1 Q-16 -4 -13 3 Q-8 -2 -3 5Z" /><path d="M3 -1 Q13 -17 29 -7 Q23 -6 21 1 Q16 -4 13 3 Q8 -2 3 5Z" />
    </g>
    <path d="M-5 -5 L-5 -13 L-1 -7Z M5 -5 L5 -13 L1 -7Z" fill="#8a6bd6" /><ellipse rx="7" ry="8" cy="1" fill="#a58bea" />
    <circle cx="-2.500" cy="-1" r="1.700" fill="#fff" /><circle cx="2.500" cy="-1" r="1.700" fill="#fff" /><circle cx="-2.500" cy="-1" r=".8" fill={INK} /><circle cx="2.500" cy="-1" r=".8" fill={INK} />
    <path d="M-2 4 q2 2 4 0" stroke={INK} strokeWidth="1" fill="none" strokeLinecap="round" />
  </g>
)

// ---- things ---------------------------------------------------------------------

export const Crystal = ({ x, y, s = 1, c = '#c08bff', d = 0 }: P & { c?: string; d?: number }) => (
  <g transform={at(x, y, s)}>
    <circle className="hx-twinkle" style={{ animationDelay: `${d}s` }} cy="-18" r="24" fill={c} opacity=".25" />
    <path d="M-9 0 L-13 -22 L-4 -40 L6 -25 L4 0Z" fill={c} /><path d="M-4 -40 L-3 0" stroke="#fff" strokeWidth="1.500" opacity=".6" /><path d="M-13 -22 L6 -25" stroke="#fff" strokeWidth="1" opacity=".4" />
    <path d="M6 0 L8 -15 L14 -24 L19 -12 L16 0Z" fill={c} opacity=".8" /><path d="M-20 0 L-21 -10 L-16 -17 L-11 -9 L-12 0Z" fill={c} opacity=".7" />
  </g>
)

// The inside of the crystal cave.
export const Cave = ({ glow }: { glow?: string }) => (
  <>
    <rect width="400" height="200" fill="#1c1238" />
    {glow && <circle cx="280" cy="150" r="90" fill={glow} opacity=".2" />}
    <path d="M0 0 H400 V40 Q360 20 330 54 Q300 16 262 48 Q230 14 196 46 Q160 18 128 52 Q96 22 62 50 Q30 24 0 44Z" fill="#33235e" />
    <path d="M0 200 V170 Q60 156 130 172 T280 170 T400 164 V200Z" fill="#33235e" />
  </>
)

// The cliff with the waterfall. dry: no water comes down.
export function Fall({ dry }: { dry?: boolean }) {
  return (
    <g>
      <path d="M236 0 H400 V200 H256 Q238 120 236 0Z" fill="#9a8ab0" /><path d="M236 0 Q240 120 256 200 H280 Q262 110 262 0Z" fill="#8576a0" />
      {dry
        ? <><path d="M300 16 Q306 100 300 172" stroke="#7a6c92" strokeWidth="30" fill="none" /><ellipse cx="290" cy="184" rx="86" ry="13" fill="#c9b48a" /><path d="M240 184 l20 -5 l14 7 l22 -6 l18 6 l20 -4" stroke="#a8946a" strokeWidth="2" fill="none" /></>
        : (
          <>
            <path d="M300 14 Q306 100 300 176" stroke="#9fdcff" strokeWidth="34" fill="none" />
            <path d="M292 18 Q297 100 292 172 M308 22 Q313 100 308 172" stroke="#fff" strokeWidth="3" fill="none" strokeDasharray="14 10" className="hx-flash" />
            <ellipse cx="290" cy="184" rx="92" ry="14" fill="#6fc3ff" /><ellipse cx="300" cy="178" rx="34" ry="8" fill="#fff" opacity=".8" />
          </>
        )}
      <path d="M270 12 H400" stroke="#74cf84" strokeWidth="14" strokeLinecap="round" />
    </g>
  )
}

// The castle of the winged unicorns, on a cloud.
export function CloudCastle({ x, y, s = 1 }: P) {
  return (
    <g transform={at(x, y, s)}>
      <rect x="-46" y="-66" width="18" height="60" fill="#fdf2ff" /><path d="M-50 -66 L-37 -92 L-24 -66Z" fill="#ff8fc7" />
      <rect x="28" y="-66" width="18" height="60" fill="#fdf2ff" /><path d="M24 -66 L37 -92 L50 -66Z" fill="#7cc8ff" />
      <rect x="-30" y="-46" width="60" height="40" fill="#fff" /><path d="M-30 -46 v-7 h8 v7 h7 v-7 h8 v7 h14 v-7 h8 v7 h7 v-7 h8 v7" fill="#fff" />
      <rect x="-10" y="-84" width="20" height="40" fill="#fdf2ff" /><path d="M-15 -84 L0 -114 L15 -84Z" fill="#c08bff" />
      <path d="M0 -114 V-128 l11 4 l-11 4" fill="#ffd45c" stroke="#ffd45c" strokeWidth="1.500" strokeLinejoin="round" />
      <path d="M-9 -6 V-24 a9 9 0 0 1 18 0 V-6Z" fill="#c08bff" />
      <rect x="-41" y="-54" width="8" height="11" rx="4" fill="#ffe48a" /><rect x="33" y="-54" width="8" height="11" rx="4" fill="#ffe48a" /><rect x="-4" y="-72" width="8" height="11" rx="4" fill="#ffe48a" />
      <Puff x={0} y={-2} s={1.5} /><Puff x={-52} y={4} s={0.8} /><Puff x={54} y={6} s={0.8} />
    </g>
  )
}

// The thundercloud at the gate. glad: white and smiling.
export function Thunder({ x, y, s = 1, glad }: P & { glad?: boolean }) {
  const c = glad ? '#fff' : '#6c6890'
  return (
    <g transform={at(x, y, s)}>
      <g className="hx-hover">
        <Puff x={0} y={0} s={1.3} c={c} />
        <circle cx="-12" cy="2" r="4" fill="#fff" /><circle cx="12" cy="2" r="4" fill="#fff" /><circle cx="-12" cy="2.500" r="2" fill={INK} /><circle cx="12" cy="2.500" r="2" fill={INK} />
        {glad
          ? <><path d="M-8 12 q8 8 16 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" /><circle cx="-20" cy="10" r="3.500" fill="#ff9aa8" opacity=".7" /><circle cx="20" cy="10" r="3.500" fill="#ff9aa8" opacity=".7" /></>
          : <><path d="M-19 -5 L-7 -1 M19 -5 L7 -1" stroke={INK} strokeWidth="2.500" strokeLinecap="round" /><path d="M-7 15 q7 -6 14 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" /></>}
      </g>
    </g>
  )
}

// The moon flower; open shows its petals and its light.
export function MoonFlower({ x, y, s = 1, open }: P & { open?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M0 0 Q-4 -14 0 -28" stroke="#3fae7a" strokeWidth="3.500" fill="none" strokeLinecap="round" /><path d="M-1 -10 q-11 -4 -13 4 q8 3 13 -4z M0 -16 q10 -5 13 2 q-8 4 -13 -2z" fill="#3fae7a" />
      {open
        ? (
          <g transform="translate(0 -34)">
            <circle className="hx-twinkle" r="30" fill="#dff4ff" opacity=".35" />
            {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0 Q-9 -12 0 -22 Q9 -12 0 0Z" fill="#fff" stroke="#bfe0ff" strokeWidth="1" />)}
            <circle r="5" fill="#ffe48a" />
          </g>
        )
        : <path d="M-6 -30 Q-7 -44 0 -48 Q7 -44 6 -30 Q0 -26 -6 -30Z" fill="#dfeaff" stroke="#bfe0ff" strokeWidth="1" />}
    </g>
  )
}

// A falling star with its tail.
export const Shoot = ({ x, y, s = 1, d = 0 }: P & { d?: number }) => (
  <g transform={at(x, y, s)}>
    <path d="M-4 -4 L-46 -40" stroke="#fff6c9" strokeWidth="5" strokeLinecap="round" opacity=".35" /><path d="M-4 -4 L-30 -26" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
    <path className="hx-spark" style={{ animationDelay: `${d}s` }} d="M0 -11 L3.200 -4 L11 -3.300 L5 1.800 L7 9.500 L0 5.400 L-7 9.500 L-5 1.800 L-11 -3.300 L-3.200 -4Z" fill="#ffd45c" stroke="#f0a500" strokeWidth="1" />
  </g>
)

export const Heart = ({ x, y, s = 1, c = '#ff8fc7' }: P & { c?: string }) => (
  <g transform={at(x, y, s)}><path className="hx-twinkle" d="M0 8 C-12 0 -10 -10 -4 -10 C-1 -10 0 -7 0 -6 C0 -7 1 -10 4 -10 C10 -10 12 0 0 8Z" fill={c} /></g>
)

export const Drop = ({ x, y, s = 1 }: P) => (
  <path transform={at(x, y, s)} d="M0 -12 Q9 0 9 5 A9 9 0 0 1 -9 5 Q-9 0 0 -12Z" fill="#6fc3ff" stroke="#fff" strokeWidth="1.200" />
)

// A grey stone to step on or to roll away.
export const Rock = ({ x, y, s = 1, c = '#9a93ad' }: P & { c?: string }) => (
  <g transform={at(x, y, s)}><path d="M-20 0 Q-24 -16 -8 -20 Q10 -24 18 -10 Q24 0 14 2 H-14Z" fill={c} /><path d="M-10 -12 Q-2 -18 8 -14" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" opacity=".5" /></g>
)
