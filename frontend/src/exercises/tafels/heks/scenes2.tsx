// The drawings of stories 7 to 13 (book2.ts): one scene per chapter. The
// bottom left corner of a scene stays empty: the player's unicorn stands
// there.
import type { ReactNode } from 'react'
import {
  Bat, Bottle, Broom, Candle, Cat, Cauldron, Cloud, DARK, Eyes, Flame, Flyer, Forest, Ground, Hat, Hut, Room, Shelf, Sky, Spark, Star, Tree, Web, Wisp,
  Witch, at,
} from './Parts'
import {
  Armour, BabyWitch, Board, Bubble, Cake, Campfire, Castle, Clock, DragonFly, DragonHead, Egg, Envelope, Fish, Frog, Gear, Ghost, Hoop, IcePalace,
  Icicles, JUF, KIDS, Key, Ladle, MiniCake, Mug, Note, Octopus, Oven, Pine, Rays, SchoolRock, Scroll, SeaFloor, SeaWitch, Seaweed, Shell, Snowfall,
  Snowman, Splat, Stone, StoneWall, Table, Tent, TentWall, VRIES, Volcano, Vonkje, Whirl, Wreck,
} from './PartsMore'
import type { Scene2 } from './stories'

const SNOW = '#dcefff'
const chair = 'M-14 -24 h6 v22 h18 v20 h-6 v-14 h-12 v14 h-6z'

export const SCENES2: Record<Scene2, () => ReactNode> = {
  // ---- Het drakenei
  ei: () => <><Sky /><Ground /><Forest /><Tree x={300} h={96} /><Campfire x={306} y={180} /><Egg x={214} y={178} s={1.5} /><Cat x={138} y={180} awake flip /><Spark x={250} y={96} s={0.5} /><Spark x={176} y={112} s={0.4} /></>,
  vonkje: () => (
    <>
      <Sky stars={6} /><Ground /><Tree x={40} h={110} /><Tree x={372} h={96} flip />
      <Vonkje x={196} y={166} s={1.35} fire />
      <path transform={at(196, 180, 1.5)} d="M-24 -14 l8 6 l8 -8 l8 8 l8 -8 l8 8 l8 -6 A24 16 0 0 1 -24 -14Z" fill="#d8452f" />
      <circle cx="186" cy="174" r="5" fill="#ffd45c" /><circle cx="210" cy="178" r="4" fill="#ffd45c" />
      <path d="M126 176 l14 -16 l10 12 l8 -10 l4 14z" fill="#d8452f" />
      <Hat x={318} y={178} s={0.95} /><Flame x={324} y={134} s={0.8} /><Flame x={310} y={150} s={0.5} d={0.2} />
    </>
  ),
  schaduw: () => (
    <>
      <Sky stars={12} /><DragonFly x={240} y={92} s={1.05} c="#0b0618" flip />
      <g transform="translate(142 74) rotate(-100)"><Flame x={0} y={0} s={0.8} /></g>
      <Cloud x={120} y={116} s={0.6} c="#4a4470" /><Cloud x={326} y={124} s={0.7} c="#4a4470" />
      <Ground /><Forest eyes={false} /><Hut x={226} s={0.7} />
    </>
  ),
  lava: () => (
    <>
      <Sky tone="lava" moon={false} /><Volcano x={160} y={172} s={1} />
      <path d="M286 200 V84 Q326 34 400 44 V200Z" fill="#1a0f1e" /><path d="M326 168 v-40 a26 30 0 0 1 52 0 v40z" fill="#05030a" />
      <path d="M0 166 Q100 154 200 164 T400 160 V200 H0Z" fill="#ff6a2b" />
      <path d="M110 176 q24 -8 48 0 M230 190 q30 -8 60 0 M330 180 q20 -6 44 0" stroke="#ffd45c" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[130, 190], [260, 178], [350, 192]].map(([bx, by], i) => <circle key={i} className="hx-bubble" style={{ animationDelay: `${i * 0.6}s` }} cx={bx} cy={by} r="5" fill="#ffd45c" />)}
      <path d="M0 150 Q60 146 104 170 L92 200 H0Z" fill="#1a0f1e" />
      <Stone x={156} y={176} /><Stone x={224} y={170} s={1.1} /><Stone x={290} y={174} />
    </>
  ),
  moeder: () => (
    <>
      <Sky tone="cave" moon={false} /><circle cx="330" cy="160" r="150" fill="#ff6a2b" opacity=".1" />
      <path d="M0 0 H400 V20 L370 50 L350 22 L320 60 L300 24 L260 46 L240 20 L200 38 L170 18 L130 52 L110 20 L70 40 L40 18 L0 34Z" fill="#231942" />
      <rect y="172" width="400" height="28" fill="#120c22" />
      <DragonHead x={296} y={104} s={1.25} flip />
      <Vonkje x={150} y={176} s={1.05} sleep />
    </>
  ),
  drakenvlucht: () => (
    <>
      <Sky stars={30} /><Cloud x={70} y={190} s={1.3} c="#2a2256" /><Cloud x={200} y={196} s={1.6} c="#2a2256" /><Cloud x={340} y={188} s={1.3} c="#2a2256" />
      <DragonFly x={214} y={112} s={1.35} />
      <g className="hx-hover"><Witch x={196} y={102} s={0.5} wand={false} happy /><Vonkje x={236} y={102} s={0.5} /></g>
      <Star x={110} y={60} s={0.7} /><Star x={150} y={30} s={0.5} d={0.5} />
    </>
  ),

  // ---- De heksenschool
  post: () => <><Room /><Cauldron x={170} s={1.1} goo="#e0a84f" /><Bat x={236} y={52} s={1.4} /><Envelope x={196} y={98} s={0.6} rot={18} c="#f6ecd6" /><Witch x={296} s={1.2} flip wand={false} /></>,
  vliegles: () => (
    <>
      <Sky stars={10} moon={false} /><Ground /><SchoolRock x={338} y={182} s={0.95} />
      <Hoop x={156} y={62} /><Hoop x={216} y={96} /><Hoop x={270} y={58} />
      <Flyer x={86} y={72} s={0.75} /><Tree x={40} h={70} />
    </>
  ),
  drankles: () => (
    <>
      <Room window={false} /><Board x={24} y={20} w={112} h={56} /><Shelf x={156} y={50} w={96} colors={['#ff6fae', '#57b8ff', '#ffd45c']} />
      <Cauldron x={196} s={1.15} goo="#b06bff" />
      <g className="hx-buck"><circle cx="196" cy="92" r="34" fill="#b06bff" opacity=".85" /><path d="M176 80 q6 -14 20 -16" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".6" /></g>
      <Witch x={326} s={1.2} flip look={JUF} glasses wand={false} />
    </>
  ),
  kelder: () => (
    <>
      <StoneWall c="#0f0a1e" line="#1a1330" />
      <path d="M0 40 H50 V70 H90 V100 H130 V130 H170 V170 H0Z" fill="#1a1430" stroke="#2b2348" strokeWidth="3" />
      <Web x={392} y={8} r={56} /><Eyes x={258} y={112} /><Eyes x={356} y={84} d={1.6} /><Eyes x={300} y={40} d={0.8} />
      <path d="M232 20 q-4 8 0 11 q4 -3 0 -11z M286 70 q-4 8 0 11 q4 -3 0 -11z" fill="#57b8ff" />
      <Wisp x={206} y={76} /><Wisp x={246} y={150} d={0.7} c="#b9ff9a" /><Wisp x={150} y={46} d={1.2} c="#ffd0ec" />
      <Key x={332} y={146} s={1.1} rot={-30} />
    </>
  ),
  examen: () => (
    <>
      <Room /><Board x={24} y={20} w={112} h={56} />
      <Witch x={226} s={1.2} wandColor="#b9b3cc" />
      <Witch x={340} s={1.1} flip look={JUF} glasses wand={false} />
      <Witch x={132} y={186} s={0.55} wand={false} look={KIDS[0]} happy /><Witch x={164} y={190} s={0.55} wand={false} look={KIDS[1]} happy />
    </>
  ),
  diploma: () => (
    <>
      <Room />
      {[[110, 40], [150, 84], [196, 30], [250, 60], [300, 112], [346, 140], [130, 130], [270, 20]].map(([sx, sy], i) => <Star key={i} x={sx} y={sy} s={0.5 + (i % 3) * 0.2} d={i * 0.25} />)}
      <Witch x={216} s={1.25} happy wandColor="#ffd45c" /><Scroll x={156} y={106} s={1.25} rot={-10} />
      <Witch x={300} y={186} s={0.55} flip wand={false} look={KIDS[2]} happy /><Witch x={334} y={190} s={0.55} flip wand={false} look={KIDS[0]} happy /><Witch x={368} y={186} s={0.55} flip wand={false} look={KIDS[3]} happy />
    </>
  ),

  // ---- De ijsheks
  sneeuwbos: () => (
    <>
      <Sky tone="ice" stars={4} /><Ground fill={SNOW} y={166} /><Pine x={40} s={1.1} /><Pine x={112} s={0.8} y={168} /><Pine x={366} />
      <Hut x={226} s={0.9} smoke={false} />
      <path transform={at(226, 172, 0.9)} d="M-34 -60 L0 -100 Q8 -112 14 -104 L42 -62 Q32 -70 24 -62 Q14 -72 4 -62 Q-6 -72 -14 -62 Q-24 -70 -34 -60Z" fill="#fff" />
      <Cauldron x={318} y={180} s={0.55} goo="#bfe6ff" /><rect x="292" y="140" width="52" height="42" rx="5" fill="#bfe6ff" opacity=".55" stroke="#fff" strokeWidth="1.5" />
      <path d="M298 146 l12 10 M330 150 l8 8" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><Cat x={150} y={174} awake flip /><Snowfall />
    </>
  ),
  sneeuwpoppen: () => (
    <>
      <Sky tone="ice" moon={false} /><path d="M110 172 L250 26 L330 112 L400 60 V172Z" fill="#2a4a7a" /><path d="M250 26 L224 54 Q238 50 250 62 Q262 48 278 56Z" fill="#fff" />
      <Ground fill={SNOW} y={172} />
      <Snowman x={156} y={176} /><Snowman x={236} y={180} s={1.2} angry ball /><Snowman x={320} y={176} angry flip />
      <circle cx="120" cy="84" r="9" fill="#fff" /><path d="M136 78 l22 -8 M138 90 l20 -2" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      <circle cx="196" cy="50" r="7" fill="#fff" /><Snowfall n={14} />
    </>
  ),
  ijsmeer: () => (
    <>
      <Sky tone="ice" stars={6} /><path d="M0 150 L70 84 L130 140 L210 70 L290 138 L350 96 L400 140 V170 H0Z" fill="#2a4a7a" />
      <path d="M210 70 L190 92 Q204 88 212 98 Q222 86 234 92Z M70 84 L56 100 Q66 98 72 106 Q80 96 88 100Z" fill="#fff" />
      <ellipse cx="210" cy="186" rx="250" ry="52" fill="#9fd8ff" /><ellipse cx="170" cy="170" rx="120" ry="12" fill="#fff" opacity=".35" />
      <path d="M190 182 Q250 166 310 182 Q250 198 190 182Z M308 182 l22 -10 v20z" fill="#16335c" opacity=".4" />
      <path d="M352 150 L300 160 L318 170 L250 176 L270 186 L170 192" stroke="#fff" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M300 160 L286 150 M250 176 L236 168" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><Pine x={24} y={150} s={0.6} /><Pine x={384} y={146} s={0.6} /><Snowfall n={10} />
    </>
  ),
  ijspaleis: () => (
    <>
      <Sky tone="ice" stars={10} /><Ground fill={SNOW} y={172} /><IcePalace x={206} y={174} />
      <Icicles x={188} y={148} n={4} w={9} len={26} /><Pine x={96} y={176} s={0.7} /><Pine x={356} y={178} s={0.8} /><Snowfall n={12} />
    </>
  ),
  vriezelda: () => (
    <>
      <Sky tone="ice" moon={false} /><Icicles x={0} y={0} n={34} w={12} len={28} /><rect y="172" width="400" height="28" fill="#a9dcff" />
      <path d="M214 176 L224 96 L240 120 V176Z M318 176 L308 92 L292 120 V176Z" fill="#2f6aa8" /><path d="M232 176 L238 62 L266 30 L294 62 L300 176Z" fill="#3f82c4" />
      <path d="M266 30 L262 176 M246 70 L250 176" stroke="#fff" strokeWidth="2" opacity=".6" />
      <Witch x={266} s={1.1} flip look={VRIES} wandColor="#ffffff" />
      <path d="M204 86 L160 96 L172 108 L112 122" stroke="#8fd3ff" strokeWidth="12" fill="none" strokeLinejoin="round" strokeLinecap="round" opacity=".4" />
      <path className="hx-flash" d="M204 86 L160 96 L172 108 L112 122" stroke="#fff" strokeWidth="4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Spark x={108} y={124} s={0.9} c="#fff" /><Snowfall n={10} />
    </>
  ),
  chocomel: () => (
    <>
      <Sky tone="dawn" moon={false} /><circle cx="110" cy="70" r="30" fill="#ffe14d" /><circle cx="110" cy="70" r="46" fill="#ffe14d" opacity=".25" />
      <Ground fill="#3f8f5a" y={174} /><ellipse cx="150" cy="184" rx="34" ry="7" fill="#fff" /><ellipse cx="350" cy="190" rx="40" ry="7" fill="#fff" />
      {[[120, 172, '#ff6fae'], [186, 178, '#ffe14d'], [300, 172, '#a77bff'], [330, 176, '#ff6fae']].map(([fx, fy, c], i) => <g key={i}><path d={`M${fx} ${fy} v-12`} stroke="#2f6b3a" strokeWidth="2" /><circle cx={fx as number} cy={(fy as number) - 14} r="4.5" fill={c as string} /></g>)}
      <Witch x={236} s={1.25} flip look={{ ...VRIES, nose: '#ff9fc0' }} wand={false} happy /><Mug x={200} y={124} s={1.1} />
    </>
  ),

  // ---- Het spookkasteel
  kasteel: () => (
    <>
      <Sky stars={10} /><ellipse cx="270" cy="216" rx="210" ry="74" fill={DARK} /><Castle x={268} y={152} s={0.95} /><Tree x={40} h={100} />
      <g transform="translate(150 66) rotate(34)"><Hat x={0} y={0} s={0.62} /></g>
      <path d="M96 60 q14 -8 28 0 M88 78 q16 -8 30 0 M108 92 q10 -6 22 0" stroke="#d9d2ff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
      <Bat x={356} y={34} s={0.6} /><Bat x={192} y={30} s={0.5} d={0.2} />
    </>
  ),
  harnassen: () => (
    <>
      <StoneWall /><rect y="176" width="400" height="24" fill="#5c0c24" />
      {[104, 386].map((tx) => <g key={tx}><path d={`M${tx} 96 v-16`} stroke="#5a3d2b" strokeWidth="5" strokeLinecap="round" /><Flame x={tx} y={80} s={0.6} /><circle cx={tx} cy="66" r="26" fill="#ff8a2b" opacity=".12" /></g>)}
      <Armour x={160} y={182} s={1.25} /><Armour x={240} y={182} s={1.25} alive /><Armour x={320} y={182} s={1.25} />
    </>
  ),
  spookzaal: () => (
    <>
      <Room window={false} /><Table x={104} y={178} w={150} h={40} />
      <Candle x={140} y={138} s={0.8} lit={false} /><Candle x={180} y={138} s={0.8} lit={false} /><Candle x={220} y={138} s={0.8} lit={false} />
      <g className="hx-hover"><path transform="translate(124 84) rotate(-20)" d={chair} fill="#b9854a" /></g>
      <g className="hx-hover" style={{ animationDelay: '.6s' }}><path transform="translate(290 96) rotate(16)" d={chair} fill="#b9854a" /></g>
      <rect x="308" y="126" width="84" height="52" rx="4" fill="#120a24" /><rect x="308" y="132" width="84" height="10" fill="#f6ecd6" />
      {[320, 332, 344, 356, 368, 380].map((kx) => <rect key={kx} x={kx} y="132" width="5" height="6" fill="#120a24" />)}
      <Note x={326} y={104} /><Note x={354} y={84} d={0.5} c="#b9a4ff" /><Note x={380} y={106} d={1} />
      <Ghost x={206} y={56} s={0.95} hat />
    </>
  ),
  spookje: () => (
    <>
      <Sky tone="inside" moon={false} /><path d="M-10 70 L200 -24 L410 70" stroke="#3d261a" strokeWidth="12" fill="none" /><path d="M120 34 V170 M280 34 V170" stroke="#2a1a40" strokeWidth="6" />
      <rect y="170" width="400" height="30" fill="#1a0f2a" /><circle cx="200" cy="56" r="22" fill="#150f38" stroke="#5a3d2b" strokeWidth="5" /><circle cx="206" cy="52" r="8" fill="#fff3b0" />
      <Web x={392} y={62} r={48} /><rect x="130" y="140" width="56" height="34" rx="4" fill="#6b4226" stroke="#3d2414" strokeWidth="2" /><path d="M130 152 h56" stroke="#3d2414" strokeWidth="2" />
      <Ghost x={246} y={150} s={1.25} mood="sad" /><Hat x={324} y={176} s={0.9} />
    </>
  ),
  spokenraad: () => (
    <>
      <Room /><Ghost x={186} y={92} s={1.6} mood="stern" /><Ghost x={262} y={90} s={1.9} mood="stern" d={0.5} /><Ghost x={338} y={92} s={1.6} mood="stern" d={1} />
      <Ghost x={128} y={158} s={0.8} mood="sad" d={0.9} />
    </>
  ),
  gil: () => (
    <>
      <Sky stars={8} /><Ground /><Castle x={130} y={150} s={0.55} /><Tree x={318} h={128} />
      <Witch x={322} y={72} s={0.7} flip hat={false} wand={false} />
      <path d="M286 30 l-8 -8 M300 22 l-2 -11 M344 22 l4 -11 M358 32 l9 -7" stroke="#ffe14d" strokeWidth="2.5" strokeLinecap="round" />
      <Ghost x={206} y={126} s={1.4} mood="boo" hat /><Bat x={254} y={52} s={0.7} /><Bat x={160} y={40} s={0.6} d={0.2} /><Cat x={262} y={180} awake />
    </>
  ),

  // ---- Baby Grimmelda
  klok: () => <><Room /><Clock x={270} y={178} s={1.35} back h={300} m={200} /><Witch x={162} s={1} wand={false} look={{ hair: '#ff9a4d' }} /><Spark x={206} y={76} s={0.7} c="#9dff7a" /><Spark x={334} y={50} s={0.6} c="#9dff7a" /><Spark x={224} y={130} s={0.5} c="#9dff7a" /></>,
  babyheks: () => (
    <>
      <Room window={false} /><rect x="290" y="62" width="90" height="6" rx="2" fill="#5a3d2b" /><Cat x={336} y={62} s={0.85} awake flip />
      <g transform="rotate(-8 186 176)"><Hat x={186} y={176} s={1.7} /></g><BabyWitch x={246} y={178} s={1.35} cry />
      <Frog x={130} y={178} /><Frog x={310} y={160} flip d={0.3} /><Frog x={356} y={180} d={0.6} /><Frog x={156} y={112} s={0.8} flip d={0.45} />
      <Spark x={284} y={120} s={0.6} c="#9dff7a" />
    </>
  ),
  babybezem: () => (
    <>
      <Room /><path d="M210 0 V36" stroke="#5a3d2b" strokeWidth="3" /><path d="M192 54 L200 34 H220 L228 54Z" fill="#ffd45c" />
      <path d="M150 96 Q210 136 280 90" stroke="#d9d2ff" strokeWidth="2" strokeDasharray="5 7" fill="none" opacity=".7" />
      <Broom x={262} y={98} rot={-14} /><g className="hx-hover"><BabyWitch x={258} y={96} s={1.05} /></g>
      <Shelf x={24} y={66} w={110} colors={['#ff6fae', '#ffd45c']} /><g transform="rotate(50 150 124)"><Bottle x={150} y={124} c="#57b8ff" /></g><g transform="rotate(-30 116 146)"><Bottle x={116} y={146} s={0.9} c="#7be86a" /></g>
    </>
  ),
  tandwielen: () => (
    <>
      <Sky tone="wood" moon={false} />
      <Gear x={126} y={64} r={46} /><Gear x={222} y={112} r={36} c="#b8742f" dir={-1} /><Gear x={318} y={62} r={52} c="#d9a441" /><Gear x={350} y={168} r={30} c="#8a6220" dir={-1} teeth={8} /><Gear x={176} y={186} r={24} c="#d9a441" teeth={8} />
      <Key x={270} y={164} s={1.1} rot={-20} /><Spark x={292} y={148} s={0.5} c="#fff" />
    </>
  ),
  twaalf: () => (
    <>
      <Sky tone="wood" moon={false} /><circle cx="258" cy="98" r="88" fill="#f6ecd6" stroke="#ffd45c" strokeWidth="7" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M258 20 v12" transform={`rotate(${i * 30} 258 98)`} stroke="#3d2414" strokeWidth={i % 3 ? 3 : 6} strokeLinecap="round" />)}
      <path d="M258 98 V52" transform="rotate(-4 258 98)" stroke="#3d2414" strokeWidth="8" strokeLinecap="round" /><path className="hx-buck" d="M258 98 V30" transform="rotate(-14 258 98)" stroke="#3d2414" strokeWidth="5" strokeLinecap="round" />
      <circle cx="258" cy="98" r="7" fill="#3d2414" /><Key x={124} y={60} s={1.5} rot={-36} />
      <path d="M112 150 H148 Q148 172 136 174 V184 H146 V188 H114 V184 H124 V174 Q112 172 112 150Z" fill="#d6efff" /><circle cx="130" cy="145" r="6.5" fill="#93d96b" /><path d="M124 142 L131 130 L136 142Z" fill="#1c1132" /><circle cx="132" cy="145" r="1" fill="#1a1030" />
    </>
  ),
  speen: () => (
    <>
      <Room /><Witch x={186} s={1.3} wand={false} dummy /><Clock x={294} y={178} s={1} h={40} m={150} />
      <path d="M312 92 l14 10" stroke="#d9d2ff" strokeWidth="1.5" /><rect x="324" y="98" width="22" height="14" rx="2" fill="#f6ecd6" transform="rotate(12 335 105)" />
      <path d="M352 132 Q346 156 352 180 H392 Q398 156 392 132Z" fill="#8a5a2b" /><path d="M350 144 H394 M350 168 H394" stroke="#3d2414" strokeWidth="3" /><ellipse cx="372" cy="132" rx="20" ry="5" fill="#3a6fb0" />
      <Frog x={372} y={132} s={0.9} />
    </>
  ),

  // ---- De zeeheks
  strand: () => (
    <>
      <Sky stars={10} /><rect y="118" width="400" height="60" fill="#1d3f73" />
      <path d="M20 132 q14 -7 28 0 t28 0 M150 142 q14 -7 28 0 t28 0 M280 130 q14 -7 28 0 t28 0 M90 156 q14 -7 28 0 t28 0" stroke="#bfe0ff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".6" />
      <Ground fill="#b89a66" y={166} /><Witch x={240} s={1.15} wand={false} />
      <Bubble x={282} y={96} r={11} /><Bubble x={304} y={70} r={7} d={0.5} /><Bubble x={318} y={50} r={4.5} d={1} />
      <Shell x={150} y={190} s={0.7} /><Shell x={336} y={192} s={0.6} c="#ffe89a" /><Star x={300} y={188} s={0.7} />
    </>
  ),
  wier: () => (
    <>
      <Sky tone="sea" moon={false} /><Rays /><SeaFloor />
      {[[104, 110, '#2f9a5a'], [136, 150, '#1f7a4a'], [176, 96, '#3cb371'], [226, 160, '#1f7a4a'], [262, 120, '#2f9a5a'], [306, 150, '#3cb371'], [342, 104, '#1f7a4a'], [378, 140, '#2f9a5a']].map(([sx, h, c], i) => <Seaweed key={i} x={sx as number} h={h as number} c={c as string} d={i * 0.3} />)}
      <Fish x={150} y={50} /><Fish x={290} y={76} c="#ffe14d" flip d={0.6} /><Fish x={344} y={34} s={0.7} c="#ff8fc7" d={1.1} />
      <Bubble x={206} y={60} r={6} /><Bubble x={216} y={36} r={4} d={0.6} /><Bubble x={60} y={70} r={8} d={0.3} />
    </>
  ),
  inktvis: () => (
    <>
      <Sky tone="sea" moon={false} /><Rays /><SeaFloor /><Wreck x={326} y={172} s={0.85} /><Seaweed x={110} h={70} /><Seaweed x={132} h={100} c="#1f7a4a" d={0.4} />
      <Octopus x={196} y={96} s={1.35} /><Bubble x={270} y={40} r={7} /><Bubble x={286} y={20} r={4} d={0.5} />
    </>
  ),
  schelpen: () => (
    <>
      <Sky tone="wood" moon={false} /><path d="M0 46 H400 M0 96 H400 M0 146 H400 M90 0 V46 M250 46 V96 M150 96 V146 M330 96 V146" stroke="#1c110a" strokeWidth="3" /><rect y="178" width="400" height="22" fill="#1c110a" />
      <circle cx="336" cy="48" r="24" fill="#0e5a80" stroke="#c9952f" strokeWidth="6" /><Fish x={336} y={48} s={0.7} c="#ffe14d" />
      {[110, 156, 202, 248, 294, 340].map((sx, i) => <Shell key={sx} x={sx} y={132} s={0.85} c={['#ffc4e1', '#ffe89a', '#bfe6ff', '#d9c4ff', '#ffc4a8', '#c4ffd9'][i]} />)}
      {[132, 178, 270, 316, 362].map((sx, i) => <Shell key={sx} x={sx} y={180} s={0.95} c={['#bfe6ff', '#ffc4a8', '#ffe89a', '#ffc4e1', '#d9c4ff'][i]} />)}
      <Shell x={224} y={180} s={1.15} c="#fff" glow /><Note x={206} y={128} s={0.9} c="#ffe14d" /><Note x={246} y={116} s={0.9} c="#ffe14d" d={0.6} />
    </>
  ),
  zeeheks: () => (
    <>
      <Sky tone="sea" moon={false} /><rect width="400" height="200" fill="#05101f" opacity=".35" /><Rays /><SeaFloor /><Seaweed x={370} h={110} /><Seaweed x={392} h={70} c="#1f7a4a" d={0.5} />
      <Whirl x={170} y={98} s={1.6} /><Whirl x={96} y={46} s={0.7} /><SeaWitch x={304} y={150} s={1.3} flip /><Shell x={150} y={188} s={0.6} /><Bubble x={236} y={40} r={5} />
    </>
  ),
  zeeklaar: () => (
    <>
      <Sky tone="sea" moon={false} /><Rays /><SeaFloor />
      {[[120, 150], [156, 110], [200, 76], [250, 46], [150, 60], [96, 96]].map(([fx, fy], i) => <g key={i} transform={`rotate(-28 ${fx} ${fy})`}><Fish x={fx} y={fy} s={0.7} c="#e9f6ff" d={i * 0.3} /></g>)}
      <Shell x={130} y={190} s={0.8} /><Shell x={176} y={192} s={0.7} c="#ffe89a" /><Shell x={230} y={190} s={0.8} c="#bfe6ff" />
      <Octopus x={222} y={140} s={0.6} clap /><SeaWitch x={320} y={152} s={1.1} flip sing /><Note x={282} y={70} c="#ffe14d" /><Note x={300} y={44} c="#ffe14d" d={0.5} />
    </>
  ),

  // ---- Het taartmonster
  bakken: () => (
    <>
      <Room /><Ladle x={70} y={46} s={0.8} /><Table x={110} y={178} w={140} h={46} />
      <path d="M150 132 H196 Q194 110 173 110 Q152 110 150 132Z" transform="rotate(180 173 121)" fill="#e9e2ff" /><ellipse cx="173" cy="110" rx="23" ry="5" fill="#ffe89a" />
      <ellipse cx="212" cy="127" rx="6" ry="7.5" fill="#fff" /><ellipse cx="226" cy="127" rx="6" ry="7.5" fill="#f6ecd6" /><ellipse cx="238" cy="128" rx="5.5" ry="7" fill="#fff" />
      <rect x="118" y="104" width="22" height="28" rx="3" fill="#f6ecd6" /><path d="M122 114 h14 M122 120 h14" stroke="#c9a36b" strokeWidth="2" />
      <Witch x={292} s={1.2} flip wand={false} happy /><Oven x={362} y={178} s={0.75} />
    </>
  ),
  oven: () => (
    <>
      <Room window={false} /><Oven x={282} y={178} s={1.45} open /><Cake x={270} y={176} s={0.95} monster />
      <Splat x={140} y={70} s={1.3} /><Splat x={186} y={128} s={0.8} /><Splat x={110} y={30} s={0.7} /><Splat x={372} y={60} /><Spark x={330} y={40} s={0.6} c="#ff8fc7" />
    </>
  ),
  taartrolt: () => (
    <>
      <Sky stars={8} /><Ground /><Tree x={40} h={100} /><Tree x={280} h={84} flip /><Tent x={346} y={170} s={0.8} />
      <path d="M96 120 h26 M88 140 h30 M100 160 h22" stroke="#d9d2ff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <g transform="rotate(8 190 176)"><Cake x={190} y={178} s={1.2} monster /></g>
    </>
  ),
  tent: () => (
    <>
      <TentWall /><Table x={104} y={178} w={132} h={40} /><MiniCake x={132} y={136} /><MiniCake x={170} y={136} c="#8a5a2b" top="#f6ecd6" /><MiniCake x={208} y={136} c="#5fdc8a" top="#ff8fc7" />
      <g transform="translate(126 54) rotate(-30)"><Hat x={0} y={0} s={0.6} /></g><g transform="translate(206 40) rotate(24)"><Hat x={0} y={0} s={0.5} c="#5a2f9e" /></g>
      <Cake x={322} y={204} s={2.1} monster /><Splat x={236} y={90} s={0.8} />
    </>
  ),
  kaarsjes: () => (
    <>
      <TentWall /><Cake x={226} y={204} s={2} monster candles={4} lit={1} />
      <g className="hx-hover"><Broom x={338} y={40} rot={170} s={0.7} /></g><Cat x={124} y={180} awake flip />
      <rect x="98" y="142" width="22" height="26" rx="4" fill="#e9e2ff" opacity=".9" /><rect x="100" y="138" width="18" height="6" rx="2" fill="#c9a36b" /><path d="M102 152 h14 M102 158 h10" stroke="#7a4be0" strokeWidth="2" />
    </>
  ),
  jarig: () => (
    <>
      <Room window={false} /><Ladle x={70} y={46} s={1.1} />
      <rect x="140" y="26" width="150" height="96" rx="10" fill="#150f38" stroke="#5a3d2b" strokeWidth="6" /><circle cx="254" cy="56" r="13" fill="#fff3b0" />
      <circle cx="170" cy="50" r="1.6" fill="#fff6c9" /><circle cx="204" cy="40" r="1.3" fill="#fff6c9" /><circle cx="188" cy="76" r="1.6" fill="#fff6c9" />
      <rect x="130" y="120" width="170" height="9" rx="3" fill="#6b4226" /><Cake x={212} y={120} s={0.75} glad candles={1} lit={1} />
      <Witch x={340} s={1.1} flip wand={false} happy />
    </>
  ),
}
