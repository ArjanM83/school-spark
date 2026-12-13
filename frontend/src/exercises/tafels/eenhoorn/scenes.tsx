// The drawings of the Eenhoornvallei: one scene per chapter, and the task
// icons of this story line. The bottom left corner of a scene stays empty:
// the player's unicorn stands there.
import type { ReactNode } from 'react'
import { Bolt, Mushroom, Spark, Star, Wisp } from '../heks/Parts'
import { Frog, Note, Vonkje } from '../heks/PartsMore'
import type { IconEenhoorn, SceneEenhoorn } from '../heks/stories'
import { Owl, Reindeer, Zzz } from '../elf/Parts'
import {
  Acorn, BOW, Batje, Bow, Bunny, Butterfly, Cave, CloudCastle, Crystal, Drop, Fall, Flower, Fox, Heart, Hedgehog, LILA, MINT, MoonFlower, Oak, Puff,
  QUEEN, Rock, STIP, Shard, Shoot, Squirrel, Thunder, Tufts, Uni, Vale,
} from './Parts'

const DARK_OAK = { c: '#16363a', c2: '#1d4a44', trunk: '#241c3c' }
const BROWN_OWL = { c: '#b07a4a', c2: '#e9c79a' }

export const SCENES_EENHOORN: Record<SceneEenhoorn, () => ReactNode> = {
  // 1. De gebroken regenboog
  u_vallei: () => <><Vale /><Bow cx={230} cy={172} r={150} broken /><Shard x={150} y={92} rot={-20} c="#ff5f7e" fall /><Shard x={252} y={124} rot={30} c="#4fb4ff" fall d={0.5} /><Shard x={344} y={98} rot={10} c="#a77bff" fall d={1} /><Uni x={300} y={188} s={0.8} flip {...LILA} sad /></>,
  u_klaprozen: () => (
    <>
      <Vale />
      {[[124, 186], [152, 196], [178, 182], [302, 190], [332, 184], [358, 196], [386, 186], [286, 198]].map(([x, y], i) => <Flower key={i} x={x} y={y} c="#ff4a5e" s={1.1} />)}
      <Bunny x={212} y={188} s={1.2} /><Bunny x={264} y={192} s={1.1} c="#d9c2a8" flip /><Shard x={238} y={146} c="#ff5f7e" s={1.2} fall />
    </>
  ),
  u_beek: () => <><Vale /><path d="M400 150 Q300 156 240 178 T160 200 H340 Q340 184 400 176Z" fill="#6fc3ff" /><path d="M260 180 q10 -5 20 0 M310 166 q10 -5 20 0 M240 194 q10 -5 20 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" /><g opacity=".8"><Shard x={348} y={170} c="#4fb4ff" s={0.9} /></g><Rock x={226} y={196} s={0.8} /><Rock x={282} y={180} s={0.75} /><Rock x={330} y={190} s={0.6} /><Frog x={282} y={166} s={0.9} /><Flower x={130} y={184} /><Flower x={376} y={150} c="#ffe14d" s={0.8} /></>,
  u_berg: () => <><Vale ground={false} /><path d="M110 200 L250 34 L400 200Z" fill="#b9a8dc" /><path d="M250 34 L222 68 L240 62 L252 78 L266 60 L280 70Z" fill="#fff" /><Puff x={170} y={150} s={0.8} /><Puff x={324} y={122} s={0.9} /><Puff x={196} y={86} s={0.6} /><Puff x={304} y={58} s={0.7} /><Shard x={304} y={38} c="#a77bff" fall /></>,
  u_lijmen: () => <><Vale /><Bow cx={230} cy={172} r={150} broken /><Uni x={210} y={188} s={1.1} shine /><Spark x={150} y={80} /><Spark x={300} y={70} c="#ff8fc7" s={0.8} /><Spark x={356} y={130} c="#4fb4ff" s={0.7} /><Spark x={120} y={126} s={0.6} c="#5fdc8a" /></>,
  u_regenboog: () => <><Vale /><Bow cx={230} cy={172} r={150} /><Uni x={196} y={188} s={0.9} {...LILA} /><Bunny x={284} y={190} /><Butterfly x={320} y={108} /><Butterfly x={150} y={118} c="#7cc8ff" d={0.2} /><Flower x={340} y={194} /><Flower x={368} y={188} c="#ffe14d" /></>,

  // 2. Stip wil ook glinsteren
  u_stip: () => <><Vale /><Oak x={368} y={172} s={0.9} /><Uni x={140} y={156} s={0.5} {...LILA} shine /><Uni x={304} y={178} s={0.6} flip {...MINT} shine /><Uni x={210} y={190} s={0.8} {...STIP} sad dull /></>,
  u_uil: () => <><Vale tone="dusk" /><Oak x={230} y={182} s={1.5} c="#2f7f5a" c2="#3f9a6c" /><Owl x={268} y={98} s={1.2} {...BROWN_OWL} wise /><Uni x={344} y={190} s={0.6} flip {...STIP} dull /></>,
  u_vuurvliegjes: () => <><Vale tone="night" stars={16} sun={false} /><Oak x={130} y={176} s={1.2} {...DARK_OAK} /><Oak x={336} y={180} s={1.4} {...DARK_OAK} /><Wisp x={190} y={118} c="#ffe14d" /><Wisp x={240} y={148} c="#ffe14d" d={0.6} /><Wisp x={272} y={96} c="#ffe14d" d={1.1} /><Uni x={214} y={192} s={0.6} {...STIP} dull /></>,
  u_maanmeer: () => <><Vale tone="night" stars={14} /><ellipse cx="250" cy="184" rx="170" ry="28" fill="#2a4aa0" /><ellipse cx="300" cy="176" rx="26" ry="5" fill="#fff6c9" opacity=".5" /><Rock x={150} y={190} s={0.7} /><Rock x={206} y={184} s={0.7} /><Rock x={262} y={190} s={0.7} /><ellipse cx="346" cy="180" rx="42" ry="10" fill="#27604f" /><MoonFlower x={346} y={178} s={1.1} /></>,
  u_maanbloem: () => <><Vale tone="night" stars={18} /><path d="M330 42 L196 150 L290 160Z" fill="#fff6c9" opacity=".16" /><ellipse cx="240" cy="192" rx="170" ry="22" fill="#2a4aa0" /><ellipse cx="240" cy="184" rx="84" ry="14" fill="#27604f" /><MoonFlower x={236} y={180} s={1.9} open /><Uni x={332} y={192} s={0.7} flip {...STIP} dull /></>,
  u_glinster: () => <><Vale tone="night" stars={24} /><Uni x={220} y={190} s={1.15} {...STIP} shine /><Spark x={300} y={70} /><Spark x={336} y={112} s={0.7} c="#8fc8ff" /><Spark x={170} y={60} s={0.8} c="#fff" /><Spark x={140} y={100} s={0.6} c="#ff8fc7" /><Owl x={356} y={176} s={0.8} {...BROWN_OWL} wise flip /></>,

  // 3. Het feest in het wolkenkasteel
  u_vlinder: () => <><Vale /><path d="M226 86 v12" stroke="#fff" strokeWidth="1.500" /><g transform="translate(226 112) rotate(-6)"><rect x="-18" y="-12" width="36" height="24" rx="3" fill="#fffdf2" stroke="#e6c79a" strokeWidth="1" /><path d="M-18 -12 L0 3 L18 -12" stroke="#e6c79a" strokeWidth="1.500" fill="none" /><Heart x={0} y={3} s={0.6} c="#ff5f7e" /></g><Butterfly x={226} y={76} s={2} /><Butterfly x={326} y={120} c="#7cc8ff" d={0.2} /><Butterfly x={140} y={104} s={0.9} c="#c08bff" d={0.3} /><Flower x={300} y={192} /><Flower x={336} y={186} c="#ffe14d" /><Flower x={372} y={194} c="#c08bff" /></>,
  u_trap: () => <><Vale />{BOW.map((c, i) => <rect key={c} x={136 + i * 36} y={166 - i * 24} width="46" height="14" rx="7" fill={c} stroke="#fff" strokeWidth="1.500" />)}<CloudCastle x={366} y={36} s={0.32} /><Spark x={170} y={130} s={0.6} /><Spark x={250} y={84} s={0.6} c="#fff" /></>,
  u_wolken: () => <><Vale ground={false} /><CloudCastle x={336} y={74} s={0.5} /><Puff x={150} y={172} s={1.1} /><Puff x={238} y={134} s={0.9} /><Puff x={320} y={166} /><Uni x={238} y={126} s={0.7} hover wings {...MINT} /></>,
  u_donder: () => <><Vale ground={false} sun={false} /><CloudCastle x={280} y={178} s={1.3} /><Thunder x={270} y={140} s={1.2} /><Bolt x={196} y={160} s={0.7} /><Bolt x={350} y={170} s={0.5} d={0.6} /></>,
  u_bal: () => (
    <>
      <rect width="400" height="200" fill="#f3dcff" /><rect y="152" width="400" height="48" fill="#dcb2f5" />
      {[120, 210, 300, 390].map((x) => <g key={x}><rect x={x - 9} y="18" width="18" height="134" fill="#fff" /><rect x={x - 14} y="12" width="28" height="9" rx="3" fill="#ffd45c" /><rect x={x - 14} y="148" width="28" height="8" rx="3" fill="#ffd45c" /></g>)}
      <path d="M0 14 Q60 44 120 14 Q165 44 210 14 Q255 44 300 14 Q345 44 390 14" stroke="#ff8fc7" strokeWidth="4" fill="none" />
      <Spark x={165} y={44} /><Spark x={255} y={44} c="#fff" /><Spark x={345} y={44} c="#7cc8ff" />
      <Uni x={196} y={180} s={0.9} wings {...MINT} hover /><Uni x={300} y={180} s={0.9} flip wings {...LILA} hover d={0.5} />
      <Note x={150} y={84} c="#c08bff" /><Note x={250} y={74} c="#ff5fa8" d={0.4} /><Note x={346} y={88} c="#4fa8e8" d={0.8} />
    </>
  ),
  u_kasteelfeest: () => <><Vale tone="night" ground={false} stars={20} sun={false} /><CloudCastle x={236} y={182} s={1.35} /><Thunder x={350} y={56} s={0.7} glad /><Spark x={130} y={50} s={1.4} c="#ff8fc7" /><Spark x={204} y={28} s={1.1} c="#ffe14d" /><Spark x={318} y={112} s={0.9} c="#7cc8ff" /><Spark x={146} y={108} s={0.8} c="#5fdc8a" /></>,

  // 4. Het verdwaalde vosje
  u_vosje: () => <><Vale /><Tufts xs={[130, 170, 300, 340, 376]} /><Fox x={236} y={190} s={1.4} sad /><Tufts xs={[196, 280]} y={194} /><Butterfly x={320} y={100} s={0.8} c="#7cc8ff" /></>,
  u_egel: () => <><Vale /><Fox x={132} y={166} s={0.7} /><Mushroom x={176} y={190} s={0.9} /><Mushroom x={222} y={194} c="#b06bff" /><Mushroom x={270} y={190} s={1.1} c="#57b8ff" /><Hedgehog x={336} y={192} s={1.3} flip /></>,
  u_eekhoorn: () => <><Vale /><Oak x={250} y={184} s={1.7} /><Squirrel x={292} y={90} s={1.1} flip /><Acorn x={180} y={186} rot={30} /><Acorn x={326} y={192} rot={-40} /><Acorn x={356} y={184} rot={80} /><Fox x={150} y={170} s={0.7} /></>,
  u_hert: () => <><Vale /><path d="M106 172 Q250 160 400 168 V190 Q250 182 106 194Z" fill="#6fc3ff" /><path d="M150 180 q10 -5 20 0 M330 176 q10 -5 20 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" /><Rock x={200} y={186} s={0.6} /><Rock x={256} y={182} s={0.6} /><Rock x={312} y={186} s={0.6} /><Reindeer x={300} y={166} c="#c98a4f" antlers={false} bell={false} spots flip /><Fox x={140} y={170} s={0.6} /></>,
  u_donkerbos: () => <><Vale tone="night" stars={8} sun={false} /><Oak x={150} y={180} s={1.5} {...DARK_OAK} /><Oak x={310} y={184} s={1.7} {...DARK_OAK} /><Owl x={352} y={90} s={1.1} c="#7a5638" c2="#c9a36b" /><Wisp x={222} y={150} c="#ffe14d" /><circle cx="190" cy="108" r="4" fill="#8a84a8" /><circle cx="256" cy="96" r="4" fill="#8a84a8" /><circle cx="266" cy="170" r="4" fill="#8a84a8" /><circle cx="208" cy="60" r="4" fill="#8a84a8" /></>,
  u_vossenhol: () => <><Vale tone="dusk" /><path d="M170 192 Q190 110 280 110 Q370 110 392 192Z" fill="#3f8f64" /><path d="M252 192 Q252 146 284 146 Q316 146 316 192Z" fill="#2a1a30" /><Fox x={224} y={194} s={1.4} /><Fox x={284} y={196} s={0.8} flip /><Heart x={256} y={104} s={1.2} /></>,

  // 5. De slapende waterval
  u_droog: () => <><Vale /><Fall dry /><Flower x={150} y={190} wilt /><Flower x={190} y={184} wilt s={1.1} /><Flower x={226} y={194} wilt /></>,
  u_grot: () => <><Cave glow="#c08bff" /><g transform="translate(200 42) scale(1 -1)"><Crystal x={0} y={0} s={0.8} c="#ffe14d" /></g><g transform="translate(330 48) scale(1 -1)"><Crystal x={0} y={0} s={0.6} c="#7cc8ff" /></g><Crystal x={160} y={178} s={1.2} /><Crystal x={232} y={184} s={1.6} c="#7cc8ff" d={0.4} /><Crystal x={312} y={178} s={1.3} c="#ff8fc7" d={0.8} /><Crystal x={368} y={184} s={0.9} c="#5fdc8a" d={1.2} /></>,
  u_vleermuisjes: () => <><Cave /><Batje x={170} y={96} s={1.4} /><Batje x={254} y={76} s={1.1} d={0.2} /><Batje x={326} y={110} s={1.3} d={0.35} /><Crystal x={356} y={180} s={0.8} c="#7cc8ff" /><Crystal x={146} y={180} s={0.7} /></>,
  u_draakje: () => <><Cave glow="#6fc3ff" /><ellipse cx="270" cy="180" rx="74" ry="10" fill="#6fc3ff" opacity=".6" /><Vonkje x={258} y={176} s={1.7} sleep /><Zzz x={316} y={84} /><Crystal x={150} y={180} s={0.9} /><Crystal x={370} y={178} s={0.8} c="#ff8fc7" /></>,
  u_stenen: () => <><Cave glow="#6fc3ff" /><Rock x={288} y={184} s={1.6} c="#7a7494" /><Rock x={342} y={186} s={1.3} c="#8a84a8" /><Rock x={312} y={152} s={1.2} c="#9a93ad" /><Rock x={360} y={158} s={0.9} c="#7a7494" /><Uni x={190} y={186} s={0.9} /><Vonkje x={132} y={150} s={0.7} /></>,
  u_waterval: () => <><Vale /><Fall /><Bow cx={246} cy={178} r={62} w={5} opacity={0.8} /><Vonkje x={170} y={190} /><Flower x={130} y={170} /><Flower x={214} y={196} c="#ffe14d" /><Drop x={236} y={132} s={0.6} /><Drop x={218} y={156} s={0.5} /></>,

  // 6. De nacht van de vallende sterren
  u_koningin: () => <><Vale tone="dusk" sun={false} /><path d="M150 200 Q270 96 400 176 V200Z" fill="#3f8f64" /><Uni x={270} y={140} s={1.3} wings crown {...QUEEN} shine /><Uni x={176} y={194} s={0.55} {...STIP} /><Uni x={364} y={196} s={0.6} flip {...MINT} /></>,
  u_optocht: () => <><Vale tone="dusk" sun={false} /><path d="M230 200 L400 24 V200Z" fill="#6f5fc0" /><path d="M120 198 Q250 184 306 140 T400 62" stroke="#ffe9c9" strokeWidth="14" fill="none" strokeLinecap="round" opacity=".85" /><Bunny x={170} y={194} s={0.9} /><Fox x={238} y={184} s={0.8} /><Vonkje x={296} y={150} s={0.8} /><Uni x={350} y={108} s={0.6} {...STIP} /></>,
  u_vallend: () => <><Vale tone="night" stars={20} /><Shoot x={170} y={70} /><Shoot x={262} y={112} s={1.3} d={0.4} /><Shoot x={344} y={142} s={0.9} d={0.8} /><Uni x={220} y={192} s={0.8} {...STIP} /></>,
  u_wolkdek: () => <><Vale tone="night" stars={6} sun={false} /><Puff x={130} y={50} s={1.5} c="#56508c" /><Puff x={250} y={40} s={1.8} c="#625c9a" /><Puff x={350} y={62} s={1.4} c="#56508c" /><Puff x={200} y={84} s={1.1} c="#6c66a6" /><path d="M200 136 q20 -10 40 0 M256 120 q20 -10 40 0 M310 134 q16 -8 32 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" /><Uni x={176} y={192} s={0.8} wings crown {...QUEEN} /><Fox x={262} y={194} s={0.7} /><Vonkje x={326} y={192} s={0.8} flip /></>,
  u_wens: () => <><Vale tone="night" stars={22} sun={false} /><path d="M150 200 Q270 112 400 180 V200Z" fill="#1f5246" /><circle cx="250" cy="64" r="40" fill="#ffe48a" opacity=".2" /><Shoot x={250} y={64} s={2.6} /><Uni x={306} y={164} s={0.7} flip {...STIP} /><Fox x={360} y={190} s={0.7} flip /></>,
  u_wensfeest: () => <><Vale tone="night" stars={26} sun={false} /><Bow cx={230} cy={178} r={150} opacity={0.4} /><circle cx="230" cy="128" r="54" fill="#ffe48a" opacity=".28" /><Star x={230} y={128} s={4} /><Uni x={150} y={192} s={0.8} wings crown {...QUEEN} /><Vonkje x={232} y={194} s={0.8} /><Bunny x={282} y={196} s={0.8} flip /><Uni x={322} y={192} s={0.6} flip {...STIP} shine /><Fox x={370} y={196} s={0.7} flip /></>,
}

// The task icons of the Eenhoornvallei, in a box of 48 by 48 with (0, 0) in the middle.
export const ICONS_EENHOORN: Record<IconEenhoorn, () => ReactNode> = {
  boogje: () => <Bow cx={0} cy={12} r={21} w={3.2} />,
  bloem: () => <Flower x={0} y={21} s={1.5} c="#ff4a5e" />,
  hart: () => <path d="M0 16 C-24 0 -20 -18 -8 -18 C-2 -18 0 -12 0 -10 C0 -12 2 -18 8 -18 C20 -18 24 0 0 16Z" fill="#ff8fc7" stroke="#fff" strokeWidth="1.500" />,
  maanbloem: () => <MoonFlower x={0} y={22} s={0.8} open />,
  vlinder: () => <Butterfly x={0} y={2} s={1.25} />,
  noot: () => <Note x={-2} y={2} s={1.8} c="#fff" />,
  druppel: () => <Drop x={0} y={2} s={1.5} />,
  eikel: () => <Acorn x={0} y={0} s={1.7} rot={20} />,
  kristal: () => <Crystal x={2} y={20} s={1} c="#7cc8ff" />,
  hoorn: () => <><path d="M-10 18 L3 -20 L11 18Z" fill="#ffd45c" stroke="#f0a500" strokeWidth="1.500" strokeLinejoin="round" /><path d="M-7 9 l16 -4 M-3 -2 l10 -3 M0 -11 l5 -1.500" stroke="#f0a500" strokeWidth="1.800" strokeLinecap="round" /><path d="M-15 -12 l1.500 4 l4 1.500 l-4 1.500 l-1.500 4 l-1.500 -4 l-4 -1.500 l4 -1.500z" fill="#fff" /></>,
}
