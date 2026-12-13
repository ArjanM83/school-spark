// The drawings of the Elfendorp: one scene per chapter, and the task icons
// of this story line. The bottom left corner of a scene stays empty: the
// player's unicorn stands there.
import type { ReactNode } from 'react'
import { Cloud, Spark, Star } from '../heks/Parts'
import { Gear, Pine, Snowfall, Snowman } from '../heks/PartsMore'
import type { IconElf, SceneElf } from '../heks/stories'
import { Heart } from '../eenhoorn/Parts'
import {
  Belt, Carrot, Cottage, Elf, Float, Floe, Gift, Grom, IceBear, IceCave, Lantern, Letter, Lever, Machine, Mound, Owl, Pantry, PoleSky, Prints,
  Reindeer, Robot, Roofs, Sack, Santa, Sleigh, Snow, Team, Teddy, Workshop, XmasTree, Zzz,
} from './Parts'

export const SCENES_ELF: Record<SceneElf, () => ReactNode> = {
  // 1. De weggewaaide verlanglijstjes
  e_dorp: () => <><PoleSky /><Snow /><Cottage x={150} s={0.9} /><Cottage x={316} y={166} c="#7a4a8a" door="#e0304f" /><Pine x={232} y={170} s={0.7} /><Letter x={120} y={62} rot={-20} fly /><Letter x={214} y={40} rot={15} fly d={0.5} /><Letter x={340} y={74} rot={30} fly d={1} /><Elf x={216} y={186} wave /><Snowfall n={16} /></>,
  e_dennen: () => <><PoleSky aurora={false} moon /><Snow /><Pine x={130} s={1.1} /><Pine x={212} s={1.35} /><Pine x={292} s={1} /><Pine x={364} s={1.2} /><Letter x={132} y={98} s={0.8} rot={-15} /><Letter x={216} y={72} s={0.8} rot={20} /><Letter x={294} y={106} s={0.8} rot={-30} /><Snowfall /></>,
  e_uil: () => <><PoleSky stars={20} /><Snow /><Pine x={366} s={1.1} /><path d="M150 180 V122 Q150 108 166 108 H306" stroke="#5a3d2b" strokeWidth="12" fill="none" strokeLinecap="round" /><path d="M172 101 H300" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><Owl x={226} y={98} s={1.7} /><Letter x={276} y={84} rot={12} /></>,
  e_sneeuwpop: () => <><PoleSky aurora={false} stars={10} moon /><Snow /><Snowman x={236} y={178} s={1.35} /><Letter x={284} y={100} rot={18} /><Elf x={150} y={184} wave /><Mound x={336} y={180} /><circle cx="300" cy="176" r="8" fill="#fff" stroke="#cfe6f7" strokeWidth="1.500" /><circle cx="318" cy="182" r="6" fill="#fff" stroke="#cfe6f7" strokeWidth="1.500" /></>,
  e_post: () => (
    <>
      <Workshop window={false} />
      <rect x="110" y="34" width="170" height="104" rx="5" fill="#3d241a" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
        <g key={`${r}${c}`}><rect x={116 + c * 41} y={40 + r * 32} width="35" height="26" rx="3" fill="#8a5a3c" />{(r * 4 + c) % 3 !== 1 && <Letter x={133 + c * 41} y={54 + r * 32} s={0.7} rot={(r + c) % 2 ? 8 : -8} />}</g>
      )))}
      <Letter x={150} y={166} rot={80} /><Letter x={176} y={172} rot={96} /><Letter x={204} y={168} rot={70} /><Letter x={236} y={174} rot={100} />
      <Santa x={336} y={180} s={1.15} flip />
    </>
  ),
  e_kerstman: () => <><Workshop /><Santa x={214} y={182} s={1.35} wave /><rect x="158" y="140" width="26" height="46" rx="3" fill="#fffdf2" /><path d="M163 150 h16 M163 157 h16 M163 164 h16 M163 171 h11" stroke="#b9a37a" strokeWidth="2" strokeLinecap="round" /><Elf x={120} y={184} jump /><Elf x={300} y={184} c="#e0304f" hat="#3fae5a" jump d={0.4} flip /><Spark x={150} y={60} s={0.7} /><Spark x={256} y={44} s={0.6} c="#ff8fc7" /></>,

  // 2. Paniek in de werkplaats
  e_machine: () => <><Workshop window={false} /><Machine x={160} y={170} s={1.2} wild /><Float><Teddy x={262} y={74} rot={-25} /></Float><Float d={0.5}><Teddy x={316} y={118} rot={30} s={0.9} c="#e9c79a" /></Float><Float d={1}><Teddy x={352} y={62} rot={10} s={0.8} /></Float><Elf x={300} y={184} glad={false} flip /></>,
  e_band: () => <><Workshop /><Belt x={110} y={132} w={290} /><Gift x={150} y={132} /><Gift x={222} y={132} c="#4fb4ff" r="#fff" rot={-12} /><Gift x={296} y={128} c="#3fae5a" r="#e0304f" rot={14} /><Gift x={360} y={132} c="#ffd45c" r="#e0304f" /><path d="M120 112 h20 M190 108 h20 M262 112 h18" stroke="#fff" strokeOpacity=".6" strokeWidth="2.500" strokeLinecap="round" /></>,
  e_robots: () => <><Workshop /><rect x="116" y="104" width="130" height="6" rx="2" fill="#3d241a" /><Teddy x={144} y={104} /><Gift x={188} y={104} s={0.9} c="#4fb4ff" r="#fff" /><Gift x={222} y={104} s={0.8} c="#3fae5a" /><Robot x={150} y={184} /><Robot x={224} y={176} c="#ff8fc7" d={0.3} /><Robot x={296} y={186} c="#9dff7a" d={0.6} flip /><Robot x={356} y={174} s={0.8} c="#ffd45c" d={0.2} /></>,
  e_tandwielen: () => <><rect width="400" height="200" fill="#1f3a4a" /><path d="M0 30 H400 M0 172 H400" stroke="#14262f" strokeWidth="10" /><path d="M30 0 V200 M380 0 V200" stroke="#2c5266" strokeWidth="12" /><Gear x={170} y={92} r={44} /><Gear x={248} y={122} r={30} c="#ffd45c" dir={-1} /><Gear x={304} y={74} r={36} c="#8fb0f0" /><Gear x={344} y={138} r={22} c="#c9952f" dir={-1} /><g transform="translate(212 182) rotate(-12) scale(1 .45)"><circle r="24" fill="#ff8fc7" stroke="#c94f8f" strokeWidth="5" strokeDasharray="8 6" /><circle r="8" fill="#1f3a4a" /></g><Elf x={120} y={170} s={0.9} wave /></>,
  e_hendel: () => <><Workshop window={false} /><Machine x={300} y={170} s={1.1} wild /><Lever x={186} y={172} s={1.4} /><Elf x={128} y={186} wave /><Spark x={236} y={60} /><Spark x={370} y={48} s={0.7} c="#ff8fc7" /></>,
  e_klaar: () => (
    <>
      <Workshop /><Machine x={166} y={170} s={0.95} />
      {[[250, 184, '#e0304f', '#ffd45c'], [276, 184, '#4fb4ff', '#fff'], [302, 184, '#3fae5a', '#e0304f'], [328, 184, '#ffd45c', '#e0304f'], [263, 164, '#ff8fc7', '#fff'], [289, 164, '#e0304f', '#ffd45c'], [315, 164, '#4fb4ff', '#ffd45c'], [276, 144, '#3fae5a', '#fff'], [302, 144, '#ffd45c', '#e0304f'], [289, 124, '#e0304f', '#fff']].map(([gx, gy, c, r], i) => (
        <Gift key={i} x={gx as number} y={gy as number} s={1.05} c={c as string} r={r as string} />
      ))}
      <Elf x={368} y={186} jump wave flip />
    </>
  ),

  // 3. Vlok durft niet te vliegen
  e_stal: () => <><Workshop window={false} lights={false} c="#7a5234" floor="#c9a34f" /><Lantern x={150} y={88} s={0.8} /><Reindeer x={246} y={170} s={1.25} star shy /><rect x="196" y="124" width="76" height="50" rx="8" fill="#e6c25a" /><path d="M196 142 h76 M196 158 h76 M222 124 v50 M248 124 v50" stroke="#b8963a" strokeWidth="2" /><path d="M186 176 l10 -10 M280 176 l-8 -12 M300 178 l6 -10" stroke="#e6c25a" strokeWidth="3" strokeLinecap="round" /><Carrot x={330} y={156} rot={40} /><Carrot x={356} y={168} rot={70} /><Carrot x={318} y={176} rot={100} /></>,
  e_springen: () => <><PoleSky aurora={false} tone="dawn" stars={0} /><Snow /><Mound x={176} y={178} /><Mound x={258} y={174} s={1.2} /><Mound x={344} y={178} /><Reindeer x={236} y={120} s={1.1} fly star /><Elf x={130} y={176} wave jump /></>,
  e_zweven: () => <><PoleSky stars={22} moon /><Snow y={182} /><Cloud x={130} y={56} s={0.6} c="#dfeaf5" /><Cloud x={336} y={124} s={0.55} c="#dfeaf5" /><Cloud x={250} y={36} s={0.45} c="#dfeaf5" /><Reindeer x={186} y={150} s={1.5} fly star /><Spark x={150} y={150} s={0.6} /><Spark x={300} y={170} s={0.5} /></>,
  e_mist: () => <><PoleSky tone="storm" stars={0} aurora={false} /><Snow c="#c9d6e6" shade="#a9bad0" /><Lantern x={150} y={178} /><Lantern x={250} y={174} lit={false} /><Lantern x={346} y={178} lit={false} /><Reindeer x={196} y={180} s={0.9} star shy /><rect width="400" height="200" fill="#dfe8f2" opacity=".28" /><path d="M0 90 Q100 70 200 92 T400 84 V122 Q300 132 200 116 T0 126Z" fill="#fff" opacity=".35" /><path d="M0 140 Q120 126 240 142 T400 136 V160 Q280 168 160 158 T0 164Z" fill="#fff" opacity=".3" /></>,
  e_vlucht: () => <><PoleSky stars={26} moon /><Cloud x={90} y={196} s={1.2} c="#2f4f86" /><Cloud x={300} y={200} s={1.4} c="#2f4f86" /><g transform="rotate(-8 200 110)"><Team x={150} y={128} lead /></g><Star x={110} y={52} s={1.3} /><Star x={236} y={38} /><Star x={360} y={96} s={1.3} d={0.4} /><Star x={320} y={164} d={0.8} /></>,
  e_voorop: () => <><PoleSky moon stars={16} /><Snow /><Cottage x={364} s={0.6} y={164} /><Sleigh x={150} y={180} santa /><path d="M190 150 L300 144" stroke="#ffd45c" strokeWidth="1.500" /><Reindeer x={236} y={182} s={0.95} /><Reindeer x={300} y={180} s={1.1} star /><Spark x={346} y={96} s={0.7} /><Spark x={300} y={84} s={0.5} c="#ff8fc7" /></>,

  // 4. De ster van de kerstboom
  e_boomdonker: () => <><PoleSky aurora={false} stars={8} /><Snow /><Cottage x={364} s={0.6} y={166} /><XmasTree x={222} y={178} s={1.25} lit={false} star={false} /><Elf x={130} y={176} glad={false} /><Elf x={312} y={186} c="#e0304f" hat="#3fae5a" glad={false} flip /></>,
  e_sporen: () => <><PoleSky stars={14} /><path d="M140 180 L250 44 L300 112 L342 66 L400 150 V200 H140Z" fill="#9fcbe8" /><path d="M250 44 L224 76 L242 70 L252 84 L266 66Z M342 66 L324 86 L340 82 L352 94 L356 84Z" fill="#fff" /><Snow /><path d="M250 172 Q250 122 280 122 Q310 122 310 172Z" fill="#0f2a55" /><Prints x={124} y={190} n={4} dx={38} dy={-5} /></>,
  e_ijsgrot: () => <><IceCave glow /><path d="M150 46 L160 104 L170 46Z M214 30 L222 82 L232 30Z M262 44 L270 96 L280 44Z" fill="#dff2ff" /><Elf x={170} y={186} wave /><Spark x={300} y={118} s={1.2} /><Spark x={330} y={140} s={0.6} /></>,
  e_grom: () => <><IceCave glow /><path d="M236 182 l16 -26 h84 l16 26z" fill="#bfe6ff" stroke="#fff" strokeWidth="2" /><Grom x={294} y={158} s={1.5} star /><Spark x={220} y={100} s={0.6} /><Spark x={356} y={90} s={0.5} /></>,
  e_piek: () => <><PoleSky stars={12} /><Snow /><XmasTree x={220} y={180} s={1.25} lit={false} star={false} /><path d="M296 182 L262 56 M320 182 L286 56 M298 164 h22 M293 144 h22 M288 124 h22 M283 104 h22 M278 84 h21" stroke="#c9a36b" strokeWidth="4" strokeLinecap="round" /><Elf x={282} y={84} s={0.85} wave flip /><Star x={250} y={30} s={1.9} /></>,
  e_boomlicht: () => <><PoleSky stars={18} /><Snow /><XmasTree x={220} y={178} s={1.25} /><Grom x={316} y={186} glad /><Elf x={130} y={176} jump wave /><Elf x={366} y={186} c="#e0304f" hat="#3fae5a" jump d={0.4} flip /><Snowfall n={14} /></>,

  // 5. Het ijsbeertje in de voorraadkamer
  e_voorraad: () => <><Workshop window={false} lights={false} c="#5a4a3a" floor="#3a2e24" /><Pantry x={112} y={60} w={170} /><Pantry x={250} y={104} w={140} /><Sack x={178} y={180} s={1.2} /><Sack x={232} y={182} s={1.3} c="#9a6a44" /><Sack x={288} y={180} s={1.1} /><IceBear x={222} y={138} s={1.15} sleep /><Zzz x={278} y={82} /></>,
  e_glijden: () => <><PoleSky tone="dawn" stars={0} aurora={false} /><path d="M0 192 Q150 184 250 120 T400 36 V200 H0Z" fill="#eaf6ff" /><path d="M120 196 Q230 180 300 120" stroke="#cfe6f7" strokeWidth="5" fill="none" strokeLinecap="round" /><g transform="rotate(-28 230 132)"><IceBear x={230} y={136} s={0.95} flip sit /><path d="M262 118 h26 M266 130 h20" stroke="#9fcbe8" strokeWidth="3" strokeLinecap="round" /></g><g transform="rotate(-28 330 72)"><Elf x={330} y={76} s={0.9} wave flip /></g><Pine x={376} y={44} s={0.5} /></>,
  e_berensporen: () => <><PoleSky stars={12} /><rect y="136" width="400" height="50" fill="#143a70" /><Floe x={300} y={150} w={50} /><Floe x={366} y={144} w={40} /><Snow /><Prints x={140} y={190} n={5} big dx={52} dy={-4} /><IceBear x={170} y={168} s={0.75} /></>,
  e_schotsen: () => <><PoleSky stars={10} moon /><rect y="118" width="400" height="82" fill="#143a70" /><path d="M0 130 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#3f6fb0" strokeWidth="2" fill="none" /><Floe x={140} y={176} w={74} /><Floe x={228} y={154} w={66} /><Floe x={310} y={174} w={72} /><Floe x={376} y={142} w={56} /><IceBear x={222} y={148} s={0.7} /><Elf x={310} y={166} s={0.8} wave flip /></>,
  e_mamabeer: () => <><PoleSky stars={14} /><Snow /><path d="M206 180 Q216 92 300 92 Q384 92 394 180Z" fill="#fff" /><path d="M252 180 Q252 126 300 126 Q348 126 348 180Z" fill="#12264f" /><IceBear x={292} y={180} s={1.3} sleep /><Zzz x={340} y={104} /><IceBear x={150} y={186} s={0.7} /></>,
  e_berenknuffel: () => <><PoleSky /><Snow /><IceBear x={236} y={184} s={1.8} sit /><IceBear x={286} y={186} s={0.85} flip sit /><Heart x={262} y={70} s={1.4} /><Heart x={296} y={96} /><Heart x={226} y={92} s={0.8} /><Elf x={356} y={186} wave jump flip /></>,

  // 6. De grote kerstnacht
  e_laden: () => <><PoleSky stars={12} /><Snow /><Cottage x={360} y={166} s={0.8} /><Sleigh x={224} y={182} s={1.35} /><Sack x={150} y={188} s={0.9} /><Elf x={122} y={184} s={0.85} wave /><Gift x={300} y={188} /><Gift x={322} y={190} c="#4fb4ff" r="#fff" s={0.8} /><Elf x={344} y={190} s={0.8} c="#e0304f" hat="#3fae5a" flip jump /></>,
  e_opstijgen: () => <><PoleSky stars={20} moon /><Roofs y={176} /><g transform="rotate(-12 200 100)"><Team x={130} y={108} lead /></g><Spark x={110} y={130} s={0.7} /><Spark x={140} y={150} s={0.5} c="#ff8fc7" /></>,
  e_daken: () => <><PoleSky stars={16} /><Roofs y={150} /><Santa x={232} y={132} s={0.7} wave /><Gift x={268} y={110} rot={-15} s={0.9} /><Sleigh x={120} y={118} s={0.6} /><Reindeer x={52} y={118} s={0.5} flip /><Snowfall n={14} /></>,
  e_storm: () => <><PoleSky tone="storm" stars={0} aurora={false} /><path d="M250 200 L330 78 L400 176 V200Z" fill="#8fa5c4" /><path d="M330 78 L308 112 L324 106 L334 120 L350 108Z" fill="#fff" /><circle className="hx-twinkle" cx="330" cy="58" r="34" fill="#bfe9ff" opacity=".4" /><Grom x={330} y={80} s={0.75} glad flip /><Team x={120} y={150} s={0.75} lead /><path d="M40 60 h60 M150 40 h80 M60 100 h40 M220 90 h60 M300 150 h50" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" /><Snowfall n={40} /></>,
  e_laatste: () => <><PoleSky tone="dawn" stars={3} aurora={false} /><circle cx="320" cy="170" r="46" fill="#ffe48a" opacity=".55" /><Snow /><Cottage x={270} y={176} s={1.25} /><Sleigh x={160} y={184} s={0.9} santa /><Gift x={330} y={188} /><Gift x={352} y={190} c="#3fae5a" r="#e0304f" s={0.85} /><Gift x={372} y={188} c="#4fb4ff" r="#fff" s={0.7} /></>,
  e_kerstfeest: () => <><Workshop /><XmasTree x={206} y={172} s={1.05} /><Gift x={166} y={184} /><Gift x={236} y={186} c="#4fb4ff" r="#fff" s={0.9} /><Reindeer x={130} y={184} s={0.8} star /><IceBear x={272} y={186} s={0.6} sit flip /><Santa x={318} y={184} flip wave /><Grom x={368} y={186} s={0.8} glad flip /></>,
}

// The task icons of the Elfendorp, in a box of 48 by 48 with (0, 0) in the middle.
export const ICONS_ELF: Record<IconElf, () => ReactNode> = {
  lijstje: () => <Letter x={0} y={0} s={1.5} rot={-8} />,
  den: () => <Pine x={0} y={20} s={0.42} />,
  uil: () => <Owl x={0} y={20} s={0.95} c="#f3e2c4" c2="#c9a36b" />,
  beer: () => <Teddy x={0} y={19} s={1.1} />,
  cadeau: () => <Gift x={0} y={16} s={1.5} />,
  wortel: () => <Carrot x={2} y={2} s={1.25} rot={30} />,
  lantaarn: () => <><circle cy="-2" r="18" fill="#ffe48a" opacity=".3" /><path d="M-9 12 H9 L7 -10 H-7Z" fill="#ffe48a" stroke="#3b2a1a" strokeWidth="2.500" strokeLinejoin="round" /><path d="M-11 -10 H11 L0 -20Z" fill="#3b2a1a" /><rect x="-10" y="12" width="20" height="5" rx="2" fill="#3b2a1a" /></>,
  hendel: () => <Lever x={0} y={20} s={0.5} />,
  raadsel: () => <><path d="M-8 -8 Q-8 -18 0 -18 Q9 -18 9 -9 Q9 -3 0 1 V7" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cy="15" r="3.400" fill="#fff" /></>,
}
