// The drawings of the stories: one scene per chapter, built from a small
// set of parts (Parts.tsx, PartsMore.tsx), and the small task icons. All
// SVG, like the rest of the app. The scenes of the Heksenbos are in
// scenes1.tsx (stories 1 to 6), scenes2.tsx (7 to 13) and scenes3.tsx (14
// to 20); those of the Elfendorp and the Eenhoornvallei, with their task
// icons, in ../elf/scenes.tsx and ../eenhoorn/scenes.tsx.
import type { ReactNode } from 'react'
import { Bat, Bolt, Book, Bottle, Broom, Candle, Flame, Hat, Lock, Mushroom, Raven, Star, Thorns, Web } from './Parts'
import { Bell, Berry, Egg, Frog, Gear, Ghost, GingerMan, Hoop, Key, Lolly, Monster, Pillow, Shell, Snail, Vonkje } from './PartsMore'
import { SCENES1 } from './scenes1'
import { SCENES2 } from './scenes2'
import { SCENES3 } from './scenes3'
import { ICONS_ELF, SCENES_ELF } from '../elf/scenes'
import { ICONS_EENHOORN, SCENES_EENHOORN } from '../eenhoorn/scenes'
import type { Icon1, Icon2, SceneKey, TaskIcon } from './stories'

const SCENES: Record<SceneKey, () => ReactNode> = { ...SCENES1, ...SCENES2, ...SCENES3, ...SCENES_ELF, ...SCENES_EENHOORN }

export function Scene({ k, className }: { k: SceneKey; className?: string }) {
  return (
    <svg className={`hx-scene ${className ?? ''}`} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {SCENES[k]()}
    </svg>
  )
}

// ---- task icons --------------------------------------------------------
// Drawn in a box of 48 by 48 with (0, 0) in the middle, on a purple disc.

const ICONS1: Record<Icon1, () => ReactNode> = {
  doorn: () => <Thorns x={0} y={16} s={0.62} />,
  vleermuis: () => <Bat x={0} y={2} s={0.78} />,
  slot: () => <Lock x={0} y={-2} s={1.25} />,
  poot: () => <g fill="#fff"><ellipse cy="7" rx="10" ry="8" /><circle cx="-12" cy="-4" r="4.6" /><circle cx="-4" cy="-11" r="4.6" /><circle cx="5" cy="-11" r="4.6" /><circle cx="13" cy="-4" r="4.6" /></g>,
  spreuk: () => <><path d="M-4 -18 L2 -6 L16 -4 L5 4 L8 18 L-4 10 L-16 18 L-12 4 L-20 -6 L-8 -6Z" fill="#9dff7a" stroke="#4fb83a" strokeWidth="1.5" strokeLinejoin="round" /></>,
  paddenstoel: () => <Mushroom x={0} y={18} s={1.15} />,
  web: () => <Web x={0} y={0} r={20} />,
  flesje: () => <Bottle x={0} y={18} s={1.1} c="#ff6fae" />,
  lepel: () => <g transform="rotate(35)"><path d="M0 -6 V20" stroke="#c9a36b" strokeWidth="5" strokeLinecap="round" /><ellipse cy="-12" rx="9" ry="11" fill="#c9a36b" /><ellipse cy="-12" rx="5" ry="7" fill="#e6c79a" /></g>,
  hoef: () => <path d="M-14 12 Q-18 -16 0 -16 Q18 -16 14 12 Q8 2 0 2 Q-8 2 -14 12Z" fill="#ff8fc7" />,
  raaf: () => <Raven x={-3} y={2} s={1.15} />,
  trede: () => <path d="M-18 16 V6 H-6 V-4 H6 V-14 H18 V16Z" fill="#8a6bc4" stroke="#d9d2ff" strokeWidth="2" strokeLinejoin="round" />,
  vlam: () => <Flame x={-2} y={18} s={0.8} />,
  blad: () => <><path d="M-14 12 Q-16 -12 14 -16 Q14 10 -14 12Z" fill="#5fdc8a" /><path d="M-14 12 L8 -10" stroke="#2f9a5a" strokeWidth="2" strokeLinecap="round" /></>,
  bezem: () => <Broom x={2} y={0} rot={-35} s={0.34} />,
  bliksem: () => <Bolt x={0} y={0} s={0.62} />,
  ster: () => <Star x={0} y={0} s={1.8} />,
  hoed: () => <Hat x={-2} y={18} s={0.62} c="#5a2f9e" />,
  kom: () => <><path d="M-18 -2 H18 Q16 16 0 16 Q-16 16 -18 -2Z" fill="#e9e2ff" /><ellipse cy="-2" rx="18" ry="5" fill="#7be86a" /><path d="M-6 -4 q4 -8 8 -2 q3 4 7 -2" stroke="#ff8fc7" strokeWidth="2.6" fill="none" strokeLinecap="round" /></>,
  kaars: () => <Candle x={0} y={20} s={0.85} />,
  lichtje: () => <><circle r="18" fill="#8ff7ff" opacity=".18" /><circle r="11" fill="#8ff7ff" opacity=".4" /><circle r="5.500" fill="#fff" /></>,
  pan: () => <><ellipse cx="-4" rx="14" ry="6" fill="#8d8a99" /><path d="M-18 0 v6 q14 8 28 0 v-6" fill="#6c6978" /><path d="M10 2 h14" stroke="#6c6978" strokeWidth="5" strokeLinecap="round" /></>,
  boek: () => <Book x={0} y={16} s={0.42} />,
}

const ICONS2: Record<Icon2, () => ReactNode> = {
  tak: () => <><path d="M-16 12 L14 -12 M-2 1 L-6 -12 M6 -6 L16 -2" stroke="#c9a36b" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M14 -12 q6 -8 8 2 q-6 2 -8 -2z" fill="#5fdc8a" /></>,
  wolk: () => <g fill="#f3f0ff"><circle cx="-9" cy="3" r="8" /><circle cx="0" cy="-4" r="10" /><circle cx="10" cy="2" r="8" /><rect x="-16" y="2" width="32" height="9" rx="4.5" /></g>,
  steen: () => <><ellipse cy="4" rx="18" ry="11" fill="#8d8a99" /><ellipse cx="-4" cy="-1" rx="10" ry="4" fill="#fff" opacity=".3" /></>,
  draak: () => <Vonkje x={3} y={19} s={0.64} />,
  hoepel: () => <Hoop x={0} y={0} s={0.75} />,
  sneeuwvlok: () => <g stroke="#fff" strokeWidth="2.6" strokeLinecap="round">{[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -17 V17 M0 -11 l-5 -5 M0 -11 l5 -5 M0 11 l-5 5 M0 11 l5 5" />)}</g>,
  sneeuwbal: () => <><circle r="14" fill="#fff" /><path d="M-8 6 A12 12 0 0 0 9 8" stroke="#b9dcf5" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M-22 -8 h8 M-21 0 h6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></>,
  ijs: () => <><path d="M-18 -6 L-6 -14 L16 -10 L18 6 L4 14 L-16 10Z" fill="#bfe6ff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /><path d="M-10 -6 L0 0 L-4 8 M0 0 L10 -2" stroke="#5fa8e0" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>,
  ijspegel: () => <><path d="M-14 -16 H14 L8 -4 L4 -10 L0 18 L-5 -8 L-9 -2Z" fill="#bfe6ff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></>,
  ijsstraal: () => <path d="M4 -20 L-10 1 L-1 1 L-6 20 L12 -4 L3 -4 L9 -20Z" fill="#d6efff" stroke="#5fa8e0" strokeWidth="1.5" strokeLinejoin="round" />,
  helm: () => <><path d="M0 -16 q10 -8 13 3 q-5 -3 -8 2z" fill="#ff5f7e" /><path d="M-12 14 V-2 Q0 -22 12 -2 V14Z" fill="#c9d0e0" /><rect x="-9" y="-3" width="18" height="6" rx="2" fill="#1a1030" /><path d="M-6 7 h12 M-6 11 h12" stroke="#7a839c" strokeWidth="1.6" /></>,
  roep: () => <><path d="M-18 -14 H18 V8 H2 L-8 18 V8 H-18Z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="3" /><path d="M-9 -8 V2 M-9 -8 h4 q4 2 0 5 q5 2 0 5 h-4 M4 -8 a5 5.5 0 1 0 0.1 0 M14 -8 v6" stroke="#7a4be0" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(-2 0) scale(.9)" /><circle cx="10.5" cy="2.5" r="1.4" fill="#7a4be0" /></>,
  spook: () => <Ghost x={0} y={12} s={0.6} mood="boo" />,
  klok: () => <><circle r="16" fill="#f6ecd6" stroke="#ffd45c" strokeWidth="3" /><path d="M0 0 V-10 M0 0 L7 5" stroke="#3d2414" strokeWidth="3" strokeLinecap="round" /><circle r="2" fill="#3d2414" /></>,
  kikker: () => <Frog x={0} y={12} s={1.05} />,
  tandwiel: () => <Gear x={0} y={0} r={13} c="#ffd45c" teeth={8} />,
  sleutel: () => <Key x={-3} y={0} s={0.85} rot={-30} />,
  luchtbel: () => <><circle r="15" fill="#bfe9ff" fillOpacity=".3" stroke="#fff" strokeWidth="2" /><path d="M-8 -3 A9 9 0 0 1 0 -10" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="14" cy="-14" r="4" fill="none" stroke="#fff" strokeWidth="1.6" /></>,
  wier: () => <g fill="none" strokeLinecap="round" strokeWidth="5"><path d="M-8 18 Q-16 8 -8 -2 Q0 -10 -8 -18" stroke="#5fdc8a" /><path d="M8 18 Q0 10 8 2 Q16 -6 8 -14" stroke="#9dff7a" /></g>,
  arm: () => <><path d="M-14 16 Q-18 -6 0 -8 Q14 -8 12 4 Q10 12 2 8" stroke="#e79af5" strokeWidth="7" fill="none" strokeLinecap="round" /><circle cx="-12" cy="4" r="1.6" fill="#fff" /><circle cx="-6" cy="-5" r="1.6" fill="#fff" /><circle cx="5" cy="-7" r="1.6" fill="#fff" /></>,
  schelp: () => <Shell x={0} y={16} s={1.1} />,
  golf: () => <g fill="none" stroke="#bfe9ff" strokeLinecap="round"><path d="M0 0 Q6 -6 0 -10 Q-12 -14 -14 0 Q-14 14 4 16 Q20 14 20 -4 Q16 -22 -6 -22" strokeWidth="3" /></g>,
  ei: () => <Egg x={0} y={18} s={0.72} c="#f6ecd6" dots="#e6c79a" />,
  slagroom: () => <><path d="M0 -18 Q10 -14 6 -6 Q16 -4 12 6 Q20 10 14 16 H-14 Q-20 10 -12 6 Q-16 -4 -6 -6 Q-10 -14 0 -18Z" fill="#fff" /><path d="M-6 2 q6 4 12 0 M-9 10 q9 4 18 0" stroke="#d9d2ff" strokeWidth="2" fill="none" strokeLinecap="round" /></>,
  taartpunt: () => <><path d="M-18 14 V2 L16 -8 V14Z" fill="#ffb8dd" /><path d="M-18 2 L16 -8 V-14 L-18 -4Z" fill="#fff" /><path d="M-18 8 L16 2" stroke="#e04b8f" strokeWidth="3" /><circle cx="6" cy="-15" r="4" fill="#e0304f" /></>,
  kaarsje: () => <><rect x="-4" y="-4" width="8" height="22" rx="2.5" fill="#4fb4ff" /><path d="M-4 2 l8 -4 M-4 9 l8 -4" stroke="#fff" strokeWidth="2" /><Flame x={0} y={-4} s={0.42} /></>,
  omkeer: () => <g fill="none" stroke="#9dff7a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M-14 -2 A14 14 0 0 1 12 -8" /><path d="M6 -16 L13 -8 L4 -3" /><path d="M14 2 A14 14 0 0 1 -12 8" /><path d="M-6 16 L-13 8 L-4 3" /></g>,
  spiegel: () => <><ellipse cy="-3" rx="13" ry="16" fill="#c9952f" /><ellipse cy="-3" rx="10" ry="13" fill="#bfe6ff" /><path d="M-5 -10 Q-2 -14 3 -14" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M0 13 V20" stroke="#c9952f" strokeWidth="5" strokeLinecap="round" /></>,
  mais: () => <><path d="M-10 16 Q-18 -2 -4 -6 M10 16 Q18 -2 4 -6" stroke="#5fdc8a" strokeWidth="5" fill="none" strokeLinecap="round" /><ellipse cy="-2" rx="8" ry="17" fill="#ffd45c" /><path d="M-5 -10 h10 M-7 -3 h14 M-7 4 h14 M0 -18 V14" stroke="#c9952f" strokeWidth="1.5" /></>,
  kopje: () => <><path d="M10 -4 q9 0 9 6 q0 6 -9 5" stroke="#fff" strokeWidth="3.5" fill="none" /><path d="M-14 -8 H12 V6 a8 8 0 0 1 -8 8 H-6 a8 8 0 0 1 -8 -8Z" fill="#fff" /><path d="M-10 -1 h18" stroke="#ff6fae" strokeWidth="3" /><ellipse cx="-1" cy="17" rx="15" ry="2.5" fill="#d9d2ff" /></>,
  teugel: () => <><path d="M-18 -10 Q0 16 18 -10" stroke="#c9a36b" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="-18" cy="-10" r="4" fill="none" stroke="#ffd45c" strokeWidth="2.5" /><circle cx="18" cy="-10" r="4" fill="none" stroke="#ffd45c" strokeWidth="2.5" /><path d="M-5 4 v12 M5 4 v12" stroke="#c9a36b" strokeWidth="4" strokeLinecap="round" /></>,
  lolly: () => <Lolly x={0} y={22} s={0.78} />,
  stroop: () => <><path d="M-16 -16 H16 V-8 Q12 -2 8 -8 Q6 8 0 8 Q-5 8 -6 -6 Q-10 0 -16 -8Z" fill="#f0a92e" /><path d="M0 12 q-5 7 0 9 q5 -2 0 -9z" fill="#f0a92e" /><path d="M-11 -13 h10" stroke="#ffe89a" strokeWidth="2.4" strokeLinecap="round" /></>,
  koekman: () => <GingerMan x={-4} y={20} s={0.62} />,
  zuurtje: () => <><path d="M-10 0 L-20 -8 V8Z M10 0 L20 -8 V8Z" fill="#b9f09a" /><circle r="11" fill="#ffe14d" /><path d="M-6 -4 A8 8 0 0 1 4 -8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>,
  suiker: () => <path d="M-4 -18 L2 -6 L16 -4 L5 4 L8 18 L-4 10 L-16 18 L-12 4 L-20 -6 L-8 -6Z" fill="#ff8fc7" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />,
  laars: () => <><path d="M-10 -18 H4 V2 Q18 2 18 12 V16 H-10Z" fill="#1c1132" stroke="#b9a4ff" strokeWidth="1.5" strokeLinejoin="round" /><rect x="-10" y="-6" width="14" height="5" fill="#ff6fae" /><rect x="-5" y="-7" width="6" height="7" rx="1" fill="#ffd45c" /></>,
  slak: () => <Snail x={-2} y={14} s={0.42} />,
  bes: () => <Berry x={0} y={4} s={0.95} />,
  kussen: () => <Pillow x={0} y={0} s={1.05} c="#ff8fc7" rot={-8} />,
  monster: () => <Monster x={0} y={16} s={0.8} c="#3b2a78" />,
  potje: () => <><rect x="-11" y="-10" width="22" height="26" rx="6" fill="#e9e2ff" fillOpacity=".35" stroke="#fff" strokeWidth="1.8" /><rect x="-9" y="-17" width="18" height="7" rx="2.5" fill="#c9a36b" /><circle cy="4" r="5" fill="#ffe14d" /><circle cy="4" r="2.2" fill="#fff" /></>,
  gaap: () => <g fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M-16 -2 h10 l-10 14 h10" /><path d="M0 -14 h8 l-8 10 h8" strokeWidth="2.6" /><path d="M12 -18 h5 l-5 6 h5" strokeWidth="2" /></g>,
  staart: () => <path d="M-14 16 Q14 14 12 -6 Q10 -18 0 -16" stroke="#ffb86b" strokeWidth="7" fill="none" strokeLinecap="round" />,
  kat: () => <><path d="M-13 -6 L-12 -20 L-3 -12Z M13 -6 L12 -20 L3 -12Z" fill="#1c1132" /><circle cy="0" r="15" fill="#1c1132" /><ellipse cx="-6" cy="-2" rx="3" ry="4" fill="#ffe14d" /><ellipse cx="6" cy="-2" rx="3" ry="4" fill="#ffe14d" /><path d="M-2 5 h4 l-2 2.5z" fill="#ff8fc7" /><path d="M-8 7 l-12 -2 M-8 10 l-11 4 M8 7 l12 -2 M8 10 l11 4" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" /></>,
  bel: () => <Bell x={0} y={12} s={1.05} />,
  steenkop: () => <><path d="M-11 -6 L-16 -20 L-4 -11Z M11 -6 L16 -20 L4 -11Z" fill="#b9b3cc" /><circle cy="2" r="14" fill="#b9b3cc" /><circle cx="-5" cy="0" r="3.2" fill="#ffe14d" /><circle cx="5" cy="0" r="3.2" fill="#ffe14d" /><path d="M-10 -6 L-2 -3 M10 -6 L2 -3" stroke="#4a475c" strokeWidth="2" strokeLinecap="round" /><path d="M-6 9 h12 l-3 4 l-3 -3 l-3 3z" fill="#4a475c" /></>,
  tralie: () => <g stroke="#d9d2ff" strokeWidth="4" strokeLinecap="round"><path d="M-12 -16 V16 M0 -16 V16 M12 -16 V16 M-18 -16 H18 M-18 16 H18" /><path d="M0 -4 q-6 4 0 8" stroke="#ff8a2b" /></g>,
}

const ICONS: Record<TaskIcon, () => ReactNode> = { ...ICONS1, ...ICONS2, ...ICONS_ELF, ...ICONS_EENHOORN }

export function TaskIconSvg({ k, size = 46 }: { k: TaskIcon; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-24 -24 48 48" aria-hidden>
      {ICONS[k]()}
    </svg>
  )
}
