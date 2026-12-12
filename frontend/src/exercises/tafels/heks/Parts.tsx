// The parts the drawings of the Heksenbos are built from: the sky, trees,
// the witch, her cat, a dragon, a ghost... All SVG, drawn in a viewBox of
// 400 by 200. The scenes (scenes1.tsx and further) put them together.

export const DARK = '#0e0822'
export const at = (x: number, y: number, s = 1, flip = false) => `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`

export type Tone = 'night' | 'inside' | 'dawn' | 'storm' | 'ice' | 'sea' | 'lava' | 'dream' | 'cave' | 'warm' | 'wood'
const TONES: Record<Tone, [string, string]> = {
  night: ['#150f38', '#3b2a78'], inside: ['#1c1230', '#35214f'], dawn: ['#6a5acd', '#ffc59a'], storm: ['#0f0c24', '#2a2350'],
  ice: ['#12264f', '#4f8fc9'], sea: ['#0e5a80', '#071f3d'], lava: ['#1d0a1c', '#6b1d1a'], dream: ['#2b1d6e', '#b874e8'],
  cave: ['#0b0716', '#1d1433'], warm: ['#2a1630', '#5a2f4f'], wood: ['#21140f', '#3d261a'],
}

export function Sky({ tone = 'night', moon = true, stars = 0, dimMoon }: { tone?: Tone; moon?: boolean; stars?: number; dimMoon?: boolean }) {
  const [top, bottom] = TONES[tone]
  return (
    <>
      <defs>
        <linearGradient id={`hx-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#hx-${tone})`} />
      {Array.from({ length: stars }, (_, i) => (
        <circle key={i} className="hx-twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }}
          cx={(i * 73 + 20) % 390 + 5} cy={(i * 41 + 12) % 110 + 6} r={i % 4 === 0 ? 2.2 : 1.3} fill="#fff6c9" />
      ))}
      {moon && (
        <g opacity={dimMoon ? 0.45 : 1}>
          <circle cx="322" cy="46" r="40" fill="#fff3b0" opacity=".13" />
          <circle cx="322" cy="46" r="27" fill="#fff3b0" />
          <circle cx="312" cy="38" r="5" fill="#f0df8f" /><circle cx="331" cy="54" r="7" fill="#f0df8f" /><circle cx="328" cy="34" r="3" fill="#f0df8f" />
        </g>
      )}
    </>
  )
}

export const Ground = ({ fill = DARK, y = 168 }: { fill?: string; y?: number }) => (
  <path d={`M0 ${y} Q90 ${y - 14} 200 ${y - 4} T400 ${y - 8} V200 H0Z`} fill={fill} />
)

export function Tree({ x, h = 110, y = 172, flip }: { x: number; h?: number; y?: number; flip?: boolean }) {
  return (
    <g transform={at(x, y, 1, flip)} stroke={DARK} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M-9 0 L-4 ${-h} L4 ${-h} L10 0Z`} fill={DARK} strokeWidth="2" />
      <path strokeWidth="6" d={`M0 ${-h * 0.5} l-28 -22 l-4 -18 M-18 ${-h * 0.5 - 14} l-16 2 M1 ${-h * 0.68} l26 -20 l16 0 M18 ${-h * 0.68 - 14} l4 -16`} />
      <path strokeWidth="5" d={`M0 ${-h + 2} l-14 -22 l-10 -2 M0 ${-h + 2} l14 -26 l12 -4 M8 ${-h - 10} l-2 -14`} />
    </g>
  )
}

export const Eyes = ({ x, y, d = 0 }: { x: number; y: number; d?: number }) => (
  <g className="hx-blink" style={{ animationDelay: `${d}s` }} fill="#ffe14d">
    <ellipse cx={x - 6} cy={y} rx="3.6" ry="4.6" /><ellipse cx={x + 6} cy={y} rx="3.6" ry="4.6" />
    <circle cx={x - 6} cy={y} r="1.4" fill={DARK} /><circle cx={x + 6} cy={y} r="1.4" fill={DARK} />
  </g>
)

export function Bat({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) {
  const wing = 'M-3 -1 Q-13 -17 -29 -7 Q-23 -6 -21 1 Q-16 -4 -13 3 Q-8 -2 -3 5Z'
  return (
    <g transform={at(x, y, s)}>
      <g className="hx-flap" style={{ animationDelay: `${d}s` }} fill="#0b0618">
        <path d={wing} /><path d={wing} transform="scale(-1 1)" />
        <ellipse rx="5" ry="7" cy="1" />
        <path d="M-4.5 -4 L-4 -11 L-0.5 -6Z M4.5 -4 L4 -11 L0.5 -6Z" />
        <circle cx="-2" cy="-1" r="1.1" fill="#ffe14d" /><circle cx="2" cy="-1" r="1.1" fill="#ffe14d" />
      </g>
    </g>
  )
}

export const Thorns = ({ x, y = 172, s = 1 }: { x: number; y?: number; s?: number }) => (
  <g transform={at(x, y, s)}>
    <path d="M-30 0 Q-34 -22 -16 -26 Q-12 -44 4 -34 Q20 -46 24 -26 Q38 -20 30 0Z" fill="#2c1b4a" stroke="#5b3d8f" strokeWidth="2" />
    <path d="M-22 -18 l-9 -8 M-8 -32 l-3 -12 M10 -36 l6 -11 M26 -22 l10 -6 M-28 -6 l-10 -2 M30 -8 l10 0 M0 -20 l-2 -9 M14 -14 l7 -6 M-12 -10 l-7 -5"
      stroke="#8a6bc4" strokeWidth="2.6" strokeLinecap="round" />
  </g>
)

export function Hut({ x, y = 172, s = 1, smoke = true }: { x: number; y?: number; s?: number; smoke?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      {smoke && [0, 1, 2].map((i) => (
        <circle key={i} className="hx-smoke" style={{ animationDelay: `${i * 1.1}s` }} cx="27" cy="-98" r={7 + i * 2} fill="#7be86a" opacity=".7" />
      ))}
      <path d="M20 -92 h13 v30 h-13z" fill="#241640" />
      <path d="M-36 0 L-31 -48 L34 -52 L38 0Z" fill="#46305f" />
      <path d="M-48 -44 L0 -100 Q8 -112 14 -104 L50 -50Z" fill="#1c1132" />
      <path d="M-9 0 V-27 a9 9 0 0 1 18 0 V0Z" fill="#1a0f2e" /><circle cx="5" cy="-14" r="1.6" fill="#ffd45c" />
      <circle cx="-22" cy="-28" r="8" fill="#ffd45c" /><path d="M-30 -28 h16 M-22 -36 v16" stroke="#46305f" strokeWidth="2" />
      <path d="M17 -34 h13 v14 h-13z" fill="#ffd45c" /><path d="M23.5 -34 v14 M17 -27 h13" stroke="#46305f" strokeWidth="2" />
    </g>
  )
}

export function Cauldron({ x, y = 176, s = 1, goo = '#6fe05a', spoon }: { x: number; y?: number; s?: number; goo?: string; spoon?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      {[-16, 0, 16].map((fx, i) => (
        <path key={fx} className="hx-flame" style={{ animationDelay: `${i * 0.2}s` }} d={`M${fx - 8} 0 Q${fx - 10} -12 ${fx} -22 Q${fx + 10} -12 ${fx + 8} 0Z`} fill={i === 1 ? '#ffd45c' : '#ff8a2b'} />
      ))}
      <path d="M-40 -52 Q-50 -6 0 -6 Q50 -6 40 -52Z" fill="#0d0a18" />
      <ellipse cx="0" cy="-52" rx="43" ry="9" fill="#2a2140" />
      <ellipse cx="0" cy="-52" rx="35" ry="6" fill={goo} />
      {[[-14, 5], [6, 7], [20, 4]].map(([bx, r], i) => (
        <circle key={i} className="hx-bubble" style={{ animationDelay: `${i * 0.7}s` }} cx={bx} cy="-56" r={r} fill={goo} stroke="#fff" strokeOpacity=".5" />
      ))}
      {spoon && <path d="M10 -52 L34 -104" stroke="#c9a36b" strokeWidth="6" strokeLinecap="round" />}
    </g>
  )
}

export function Cat({ x, y = 176, s = 1, awake, flip }: { x: number; y?: number; s?: number; awake?: boolean; flip?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)} fill="#07040f">
      <path d="M18 -6 Q40 -4 36 -22" stroke="#07040f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="2" cy="-10" rx="22" ry="11" />
      <circle cx="-18" cy="-16" r="10" />
      <path d="M-27 -20 L-26 -32 L-18 -25Z M-10 -22 L-9 -33 L-17 -25Z" />
      {awake
        ? <><ellipse cx="-22" cy="-17" rx="2.4" ry="3" fill="#ffe14d" /><ellipse cx="-14" cy="-17" rx="2.4" ry="3" fill="#ffe14d" /></>
        : <path d="M-25 -16 q2.5 2 5 0 M-17 -16 q2.5 2 5 0" stroke="#8a7bb0" strokeWidth="1.4" fill="none" />}
    </g>
  )
}

// How a witch looks. Grimmelda is the default; the other witches of the
// stories are the same drawing in other colours.
export type Look = { robe: string; hem: string; skin: string; nose: string; hair: string; hat: string; band: string }
export const GRIM: Look = { robe: '#5a2f9e', hem: '#45217f', skin: '#93d96b', nose: '#7cc452', hair: '#ff7a3d', hat: '#1c1132', band: '#ff6fae' }

type WitchProps = {
  x: number; y?: number; s?: number; flip?: boolean; wand?: boolean; happy?: boolean; stone?: boolean
  look?: Partial<Look>
  hat?: boolean | 'tall' | 'night' // no hat, a very tall one, or a nightcap
  glasses?: boolean; ears?: boolean; glow?: boolean; dummy?: boolean; yawn?: boolean; asleep?: boolean
  wandColor?: string
}

// The witch, standing. She looks to the right; flip turns her around.
export function Witch({ x, y = 176, s = 1, flip, wand = true, happy, stone, look, hat = true, glasses, ears, glow, dummy, yawn, asleep, wandColor = '#9dff7a' }: WitchProps) {
  const L = { ...GRIM, ...look }
  return (
    <g transform={at(x, y, s, flip)}>
      <path d="M-13 -66 Q-26 -50 -20 -30 L-8 -44Z" fill={L.hair} />
      <path d="M-20 0 L-10 -54 L10 -54 L22 0Z" fill={L.robe} />
      <path d="M-20 0 L-17 -14 L19 -14 L22 0Z" fill={L.hem} />
      {stone
        ? <path d="M-24 2 L-21 -20 L-10 -26 L4 -20 L16 -26 L24 -18 L26 2Z" fill="#8d8a99" stroke="#6c6978" strokeWidth="2" />
        : <path d="M-14 0 h10 l6 4 h-16z M6 0 h10 l8 4 h-18z" fill="#120a24" />}
      {wand && (
        <>
          <path d="M8 -46 L28 -58" stroke={L.robe} strokeWidth="7" strokeLinecap="round" />
          <path d="M27 -58 L44 -80" stroke="#c9a36b" strokeWidth="3.4" strokeLinecap="round" />
          <Spark x={46} y={-84} s={0.9} c={wandColor} />
        </>
      )}
      {ears && <path d="M-11 -70 L-9 -88 L0 -75Z M2 -75 L9 -88 L12 -70Z" fill={L.hair} />}
      <circle cx="0" cy="-64" r="12" fill={L.skin} />
      <path d="M10 -66 L23 -61 L10 -58Z" fill={L.nose} /><circle cx="20" cy="-62" r="1.6" fill={L.nose} opacity=".6" />
      {asleep
        ? <path d="M1 -67 q3 3 6 0" stroke="#1a1030" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        : <circle cx="4" cy="-67" r={glow ? 2.6 : 1.9} fill={glow ? '#ff4a3d' : '#1a1030'} />}
      {glow && <circle cx="4" cy="-67" r="5" fill="#ff4a3d" opacity=".3" />}
      {glasses && <><circle cx="4" cy="-67" r="5" fill="none" stroke="#f6ecd6" strokeWidth="1.5" /><path d="M-1 -67 L-11 -69" stroke="#f6ecd6" strokeWidth="1.5" /></>}
      {yawn
        ? <ellipse cx="5" cy="-57" rx="3.6" ry="4.6" fill="#1a1030" />
        : dummy
          ? <><circle cx="9" cy="-57" r="4.5" fill="#ff8fc7" stroke="#fff" strokeWidth="1.2" /><circle cx="12" cy="-57" r="2.4" fill="none" stroke="#ff8fc7" strokeWidth="1.4" /></>
          : happy || asleep
            ? <path d="M0 -58 q5 6 10 1" stroke="#1a1030" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            : <><path d="M-1 -72 l9 3" stroke="#1a1030" strokeWidth="1.8" strokeLinecap="round" /><path d="M1 -56 q4 -3 8 0" stroke="#1a1030" strokeWidth="1.8" fill="none" strokeLinecap="round" /></>}
      {hat === 'night' ? (
        <>
          <path d="M-12 -72 Q-2 -92 12 -72Z" fill={L.hat} />
          <path d="M4 -86 Q-16 -96 -24 -74" stroke={L.hat} strokeWidth="7" fill="none" strokeLinecap="round" />
          <circle cx="-24" cy="-72" r="5" fill="#fff" /><path d="M-13 -73 H13" stroke={L.band} strokeWidth="4" strokeLinecap="round" />
        </>
      ) : hat ? (
        <>
          <ellipse cx="0" cy="-75" rx="23" ry="5.5" fill={L.hat} />
          {hat === 'tall'
            ? <path d="M-12 -76 L0 -150 Q8 -160 14 -148 L12 -76Z" fill={L.hat} />
            : <path d="M-12 -76 L3 -116 Q10 -122 16 -112 L12 -76Z" fill={L.hat} />}
          <path d="M-10.500 -82 L11.5 -82 L12 -76 L-12 -76Z" fill={L.band} /><rect x="-3" y="-83" width="7" height="7" rx="1" fill="#ffd45c" />
        </>
      ) : <path d="M-12 -68 Q-10 -80 2 -77 Q12 -78 10 -70 Q0 -74 -12 -68Z" fill={L.hair} />}
    </g>
  )
}

// The witch on her broom, or (vacuum) on a vacuum cleaner. Flies to the right.
export function Flyer({ x, y, s = 1, flip, vacuum }: { x: number; y: number; s?: number; flip?: boolean; vacuum?: boolean }) {
  return (
    <g transform={at(x, y, s, flip)}>
      <g className="hx-hover">
        <path d="M-2 -30 Q-34 -34 -52 -12 Q-30 -20 -6 -8Z" fill="#45217f" />
        {vacuum ? (
          <>
            <rect x="-44" y="-6" width="56" height="22" rx="10" fill="#ff8fc7" stroke="#e04b8f" strokeWidth="2" />
            <circle cx="-30" cy="18" r="6" fill="#3b2a5a" /><circle cx="0" cy="18" r="6" fill="#3b2a5a" />
            <path d="M12 2 Q34 -6 40 10 Q44 22 56 18" stroke="#8d8a99" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M52 12 l12 4 l-4 10 l-12 -4z" fill="#3b2a5a" />
            {[0, 1, 2].map((i) => <circle key={i} className="hx-smoke" style={{ animationDelay: `${i * 0.5}s` }} cx={-52 - i * 4} cy="6" r={4 + i} fill="#b9b3cc" opacity=".7" />)}
          </>
        ) : (
          <>
            <path d="M-46 4 L50 -6" stroke="#b9854a" strokeWidth="5" strokeLinecap="round" />
            <path d="M-44 4 L-78 -8 L-82 4 L-78 16Z" fill="#f0c04f" stroke="#c9952f" strokeWidth="1.5" /><path d="M-48 -1 v10" stroke="#8a5a2b" strokeWidth="4" />
          </>
        )}
        <path d="M-12 2 Q-8 -32 8 -32 L18 0Z" fill="#5a2f9e" />
        <path d="M8 -4 L22 8 l6 -2" stroke="#120a24" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M-2 -42 Q-14 -34 -12 -22 L-2 -30Z" fill="#ff7a3d" />
        <circle cx="8" cy="-40" r="10" fill="#93d96b" /><path d="M16 -42 L27 -38 L16 -35Z" fill="#7cc452" />
        <circle cx="11" cy="-43" r="1.6" fill="#1a1030" /><path d="M8 -34 q4 -2 7 1" stroke="#1a1030" strokeWidth="1.5" fill="none" />
        <ellipse cx="7" cy="-49" rx="19" ry="4.5" fill="#1c1132" /><path d="M-3 -50 L4 -80 Q9 -86 14 -78 L17 -50Z" fill="#1c1132" />
      </g>
    </g>
  )
}

// A broom on its own.
export const Broom = ({ x, y, rot = 0, s = 1, wild }: { x: number; y: number; rot?: number; s?: number; wild?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <g className={wild ? 'hx-buck' : undefined}>
      <path d="M-40 0 L52 0" stroke="#b9854a" strokeWidth="5" strokeLinecap="round" />
      <path d="M-38 0 L-74 -13 L-80 0 L-74 13Z" fill="#f0c04f" stroke="#c9952f" strokeWidth="1.5" /><path d="M-42 -6 v12" stroke="#8a5a2b" strokeWidth="4" />
      {wild && <><circle cx="36" cy="-7" r="2.4" fill="#fff" /><circle cx="44" cy="-7" r="2.4" fill="#fff" /><circle cx="36.500" cy="-7" r="1" fill={DARK} /><circle cx="44.500" cy="-7" r="1" fill={DARK} /></>}
    </g>
  </g>
)

export function Tower({ x, y = 150 }: { x: number; y?: number }) {
  return (
    <g transform={at(x, y)}>
      <path d="M-20 0 L-14 -112 L14 -112 L20 0Z" fill="#2c1f52" />
      <path d="M-20 -112 h40 v-12 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8z" fill="#241942" />
      <path d="M-16 -122 L0 -156 L16 -122Z" fill="#1c1132" />
      <path d="M-5 -78 a5 5 0 0 1 10 0 v12 h-10z" fill="#ffd45c" />
      <path d="M-4 -40 a4 4 0 0 1 8 0 v9 h-8z" fill="#120a24" /><path d="M-6 0 v-16 a6 6 0 0 1 12 0 v16z" fill="#120a24" />
    </g>
  )
}

export const Raven = ({ x, y, s = 1, flip, fly }: { x: number; y: number; s?: number; flip?: boolean; fly?: boolean }) => (
  <g transform={at(x, y, s, flip)}>
    <g className={fly ? 'hx-hover' : undefined} fill="#07040f">
      <path d="M-10 0 L-24 5 L-11 6Z" />
      <ellipse rx="12" ry="8" />
      {fly && <path className="hx-flap" d="M-4 -4 Q-10 -26 8 -22 Q2 -14 8 -4Z" />}
      <circle cx="10" cy="-7" r="6.5" /><path d="M15 -9 L27 -5 L15 -3Z" fill="#ffb020" />
      <circle cx="11" cy="-8" r="1.6" fill="#fff" />
      {!fly && <path d="M-3 7 v7 M4 7 v7" stroke="#ffb020" strokeWidth="1.6" />}
    </g>
  </g>
)

export function Web({ x, y, r = 70 }: { x: number; y: number; r?: number }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4)
  return (
    <g transform={at(x, y)} stroke="#d9d2ff" strokeOpacity=".7" strokeWidth="1.3" fill="none">
      {spokes.map((a) => <path key={a} d={`M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r}`} />)}
      {[0.3, 0.55, 0.8, 1].map((k) => (
        <path key={k} d={spokes.map((a, i) => `${i ? 'L' : 'M'}${Math.cos(a) * r * k} ${Math.sin(a) * r * k}`).join(' ') + 'Z'} />
      ))}
    </g>
  )
}

export const Spider = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={at(x, y, s)}>
    <g className="hx-hover">
      <path d="M-8 -2 l-16 -10 l-6 6 M-9 2 l-18 0 l-6 8 M-8 6 l-14 10 l-2 8 M8 -2 l16 -10 l6 6 M9 2 l18 0 l6 8 M8 6 l14 10 l2 8 M-6 -6 l-10 -16 M6 -6 l10 -16"
        stroke="#07040f" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cy="6" rx="13" ry="14" fill="#1a1030" /><circle cy="-10" r="9" fill="#1a1030" />
      <circle cx="-4" cy="-11" r="2.6" fill="#ffe14d" /><circle cx="4" cy="-11" r="2.6" fill="#ffe14d" />
      <circle cx="-4" cy="-11" r="1" fill={DARK} /><circle cx="4" cy="-11" r="1" fill={DARK} />
      <path d="M-4 -5 q4 3 8 0" stroke="#ff8fc7" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  </g>
)

export const Mushroom = ({ x, y, s = 1, c = '#ff5f8f' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={at(x, y, s)}>
    <circle cy="-16" r="20" fill={c} opacity=".18" />
    <path d="M-5 0 Q-7 -12 -4 -16 h8 Q7 -12 5 0Z" fill="#f6ecd6" />
    <path d="M-16 -14 Q-16 -32 0 -32 Q16 -32 16 -14Z" fill={c} />
    <circle cx="-7" cy="-22" r="2.6" fill="#fff" /><circle cx="5" cy="-26" r="2" fill="#fff" /><circle cx="8" cy="-18" r="2.4" fill="#fff" />
  </g>
)

export const Bottle = ({ x, y, s = 1, c = '#57b8ff' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={at(x, y, s)}>
    <path d="M-3 -30 h6 v8 Q11 -18 11 -8 V-2 a3 3 0 0 1 -3 3 h-16 a3 3 0 0 1 -3 -3 V-8 Q-11 -18 -3 -22Z" fill="#e9e2ff" fillOpacity=".35" stroke="#d9d2ff" strokeWidth="1.5" />
    <path d="M-10 -11 h20 v8 a2 2 0 0 1 -2 2 h-16 a2 2 0 0 1 -2 -2z" fill={c} />
    <rect x="-3.500" y="-35" width="7" height="6" rx="1.500" fill="#c9a36b" />
  </g>
)

export const Shelf = ({ x, y, w = 150, colors }: { x: number; y: number; w?: number; colors: string[] }) => (
  <g>
    <rect x={x} y={y} width={w} height="6" rx="2" fill="#5a3d2b" />
    {colors.map((c, i) => <Bottle key={i} x={x + 16 + (i * (w - 32)) / Math.max(1, colors.length - 1)} y={y - 1} c={c} s={0.9} />)}
  </g>
)

export function Spark({ x, y, s = 1, c = '#ffe14d' }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <path className="hx-spark" d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill={c} />
    </g>
  )
}

export const Star = ({ x, y, s = 1, d = 0, rise }: { x: number; y: number; s?: number; d?: number; rise?: boolean }) => (
  <g transform={at(x, y, s)}>
    <path className={rise ? 'hx-rise' : 'hx-spark'} style={{ animationDelay: `${d}s` }} d="M0 -10 L2.9 -3.6 L9.800 -3 L4.600 1.600 L6.200 8.400 L0 4.800 L-6.200 8.400 L-4.600 1.600 L-9.800 -3 L-2.900 -3.600Z" fill="#ffd45c" stroke="#f0a500" strokeWidth="1" />
  </g>
)

export const Flame = ({ x, y, s = 1, d = 0, c = '#ff8a2b' }: { x: number; y: number; s?: number; d?: number; c?: string }) => (
  <g transform={at(x, y, s)}>
    <path className="hx-flame" style={{ animationDelay: `${d}s` }} d="M-12 0 Q-18 -18 -4 -30 Q-4 -18 2 -22 Q0 -40 10 -48 Q8 -30 16 -22 Q22 -10 12 0Z" fill={c} />
    <path className="hx-flame" style={{ animationDelay: `${d + 0.15}s` }} d="M-6 0 Q-9 -10 -1 -16 Q0 -8 4 -12 Q10 -6 6 0Z" fill="#ffe14d" />
  </g>
)

export const Bolt = ({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={at(x, y, s)}>
    <path className="hx-flash" style={{ animationDelay: `${d}s` }} d="M4 -30 L-12 2 L-2 2 L-8 30 L14 -6 L3 -6 L10 -30Z" fill="#ffe14d" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
  </g>
)

export const Cloud = ({ x, y, s = 1, c = '#241d45' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={at(x, y, s)} fill={c}>
    <circle cx="-26" cy="4" r="18" /><circle cx="-4" cy="-8" r="24" /><circle cx="24" cy="2" r="20" /><rect x="-40" y="2" width="80" height="20" rx="10" />
  </g>
)

export const Candle = ({ x, y, s = 1, d = 0, lit = true }: { x: number; y: number; s?: number; d?: number; lit?: boolean }) => (
  <g transform={at(x, y, s)}>
    <rect x="-6" y="-34" width="12" height="34" rx="2" fill="#120a24" stroke="#4a3a78" strokeWidth="1.5" />
    <path d="M-6 -28 q3 6 5 0 q2 8 7 2" stroke="#4a3a78" strokeWidth="1.5" fill="none" />
    {lit && <Flame x={0} y={-36} s={0.42} d={d} c="#b06bff" />}
  </g>
)

export const Wisp = ({ x, y, d = 0, c = '#8ff7ff' }: { x: number; y: number; d?: number; c?: string }) => (
  <g className="hx-hover" style={{ animationDelay: `${d}s` }}>
    <circle cx={x} cy={y} r="14" fill={c} opacity=".15" /><circle cx={x} cy={y} r="8" fill={c} opacity=".35" /><circle cx={x} cy={y} r="4" fill="#fff" />
  </g>
)

export const Lock = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={at(x, y, s)}>
    <path d="M-8 -6 v-7 a8 8 0 0 1 16 0 v7" stroke="#d9d2ff" strokeWidth="4" fill="none" />
    <rect x="-13" y="-7" width="26" height="21" rx="5" fill="#ffd45c" stroke="#f0a500" strokeWidth="1.5" />
    <circle cy="2" r="3" fill="#7a4be0" /><path d="M0 3 v6" stroke="#7a4be0" strokeWidth="3" strokeLinecap="round" />
  </g>
)

// A small unicorn (Pluisje).
export const Pluisje = ({ x, y, s = 1, sad }: { x: number; y: number; s?: number; sad?: boolean }) => (
  <g transform={at(x, y, s)}>
    <path d="M-14 -4 Q-24 -10 -20 -26 Q-12 -22 -8 -24Z" fill="#ff8fc7" />
    <ellipse cx="0" cy="-10" rx="15" ry="13" fill="#fff7fb" /><ellipse cx="12" cy="-4" rx="9" ry="7" fill="#ffe3ef" />
    <path d="M-2 -22 L2 -40 L7 -21Z" fill="#ffd45c" /><path d="M-10 -20 L-12 -30 L-4 -23Z" fill="#fff7fb" />
    <circle cx="4" cy="-12" r="2" fill="#3b2a5a" />
    {sad ? <path d="M5 -8 q-1 5 1 7" stroke="#57b8ff" strokeWidth="2" fill="none" strokeLinecap="round" /> : <path d="M12 -2 q3 3 6 0" stroke="#3b2a5a" strokeWidth="1.400" fill="none" strokeLinecap="round" />}
  </g>
)

export const Rainbow = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => (
  <g fill="none" strokeWidth="9">
    {['#ff5f7e', '#ffa53b', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff'].map((c, i) => (
      <path key={c} d={`M${cx - r + i * 9} ${cy} A${r - i * 9} ${r - i * 9} 0 0 1 ${cx + r - i * 9} ${cy}`} stroke={c} />
    ))}
  </g>
)

export const Hat = ({ x, y, s = 1, c = '#1c1132' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={at(x, y, s)}>
    <ellipse rx="30" ry="7" fill={c} /><path d="M-16 -1 L2 -54 Q10 -62 18 -50 L16 -1Z" fill={c} />
    <path d="M-14 -8 L15.500 -8 L16 -1 L-16 -1Z" fill="#ff6fae" /><rect x="-4" y="-10" width="9" height="9" rx="1.500" fill="#ffd45c" />
  </g>
)

export const Book = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={at(x, y, s)}>
    <ellipse cy="-14" rx="52" ry="34" fill="#b06bff" opacity=".18" />
    <path d="M0 -4 Q-22 -16 -44 -6 V-40 Q-22 -50 0 -38 Q22 -50 44 -40 V-6 Q22 -16 0 -4Z" fill="#f6ecd6" stroke="#5a3d2b" strokeWidth="3" strokeLinejoin="round" />
    <path d="M0 -38 V-4" stroke="#5a3d2b" strokeWidth="2" />
    <path d="M-36 -32 q14 -5 28 1 M-36 -24 q14 -5 28 1 M-36 -16 q14 -5 28 1 M8 -31 q14 -6 28 -1 M8 -23 q14 -6 28 -1" stroke="#7a4be0" strokeWidth="2" fill="none" strokeLinecap="round" />
    <Spark x={22} y={-14} s={0.5} c="#ffd45c" />
  </g>
)

// The inside of the witch's house: a wall, a floor and a window.
export const Room = ({ window: win = true }: { window?: boolean }) => (
  <>
    <Sky tone="inside" moon={false} />
    <path d="M0 0 H400 V200 H0Z" fill="none" />
    {[60, 150, 240, 330].map((x) => <path key={x} d={`M${x} 0 V170`} stroke="#2a1a40" strokeWidth="2" />)}
    <rect y="170" width="400" height="30" fill="#1a0f2a" />
    {win && (
      <g>
        <rect x="316" y="26" width="56" height="60" rx="26" fill="#150f38" stroke="#5a3d2b" strokeWidth="5" />
        <circle cx="352" cy="50" r="9" fill="#fff3b0" /><path d="M344 26 v60 M316 60 h56" stroke="#5a3d2b" strokeWidth="3" />
      </g>
    )}
  </>
)

export const Forest = ({ eyes = true }: { eyes?: boolean }) => (
  <>
    <Tree x={36} h={120} /><Tree x={104} h={92} flip /><Tree x={372} h={112} flip />
    {eyes && <><Eyes x={70} y={140} /><Eyes x={150} y={150} d={1.3} /></>}
  </>
)

// The chest the stars are in.
export function Chest({ x, y }: { x: number; y: number }) {
  return (
    <g transform={at(x, y)}>
      <circle cy="-22" r="34" fill="#ffd45c" opacity=".16" />
      <rect x="-28" y="-30" width="56" height="30" rx="4" fill="#8a5a2b" stroke="#5a3d2b" strokeWidth="2" />
      <path d="M-28 -30 Q-28 -48 0 -48 Q28 -48 28 -30Z" fill="#a46c36" stroke="#5a3d2b" strokeWidth="2" />
      <rect x="-5" y="-34" width="10" height="12" rx="2" fill="#ffd45c" />
      <Star x={-14} y={-56} s={0.5} /><Star x={12} y={-62} s={0.4} d={0.5} />
    </g>
  )
}
