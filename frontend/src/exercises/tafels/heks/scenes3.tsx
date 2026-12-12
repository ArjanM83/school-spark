// The drawings of stories 14 to 20 (book3.ts): one scene per chapter. The
// bottom left corner of a scene stays empty: the player's unicorn stands
// there.
import type { ReactNode } from 'react'
import {
  Bolt, Bottle, Cat, Cloud, DARK, Eyes, Flame, Flyer, Ground, Hut, Mushroom, Pluisje, Raven, Room, Sky, Spark, Spider, Star, Tree, Wisp, Witch, at,
} from './Parts'
import {
  BABA, Bars, Bed, Bell, Berry, Bunting, CandyCane, CandyHouse, CloudFloor, Cushion, Dew, Egg, Envelope, GEEUW, Gargoyle, Ghost, GingerMan, Grass,
  HenHut, JUF, Jar, KIDS, Lolly, MIAUW, MIRROR, Mirror, Monster, Nest, OPPER, Pancakes, Pillow, PillowTree, SitCat, Snail, Stone, StoneWall, Syrup,
  Table, Tail, VRIES, Vonkje, WalkCat, Whirl, ZOET,
} from './PartsMore'
import type { Scene3 } from './stories'

// The attic of the witch.
const Attic = () => (
  <>
    <Sky tone="inside" moon={false} /><path d="M-10 70 L200 -24 L410 70" stroke="#3d261a" strokeWidth="12" fill="none" /><path d="M110 38 V170 M290 38 V170" stroke="#2a1a40" strokeWidth="6" />
    <rect y="170" width="400" height="30" fill="#1a0f2a" />
  </>
)

// A room in the house of sweets or the palace of the cats: warm colours.
const Warm = ({ floor = '#3a1a30' }: { floor?: string }) => (
  <>
    <Sky tone="warm" moon={false} />
    {[50, 150, 250, 350].map((x) => <rect key={x} x={x} width="50" height="172" fill="#fff" opacity=".03" />)}
    <rect y="172" width="400" height="28" fill={floor} />
  </>
)

// Koningin Miauwra: a witch with the ears and the tail of a cat.
const Miauwra = ({ x, y = 178, s = 1, flip, happy, bell }: { x: number; y?: number; s?: number; flip?: boolean; happy?: boolean; bell?: boolean }) => (
  <>
    <Tail x={x + (flip ? 16 : -16) * s} y={y - 6 * s} s={s} flip={flip} />
    <Witch x={x} y={y} s={s} flip={flip} look={MIAUW} hat={false} ears wand={false} happy={happy} />
    {bell && <Bell x={x + (flip ? -2 : 2) * s} y={y - 42 * s} s={0.42 * s} />}
  </>
)

const Rain = ({ up }: { up?: boolean }) => (
  <g stroke="#8fd3ff" strokeWidth="2" strokeLinecap="round" opacity=".75">
    {Array.from({ length: 16 }, (_, i) => {
      const rx = (i * 83 + 40) % 380 + 10, ry = (i * 47 + 20) % 150 + 10
      return <path key={i} d={up ? `M${rx} ${ry + 12} v-12 m-3 4 l3 -4 l3 4` : `M${rx} ${ry} l-3 12`} fill="none" />
    })}
  </g>
)

const cup = 'M-9 -6 H9 V2 a6 6 0 0 1 -6 6 H-3 a6 6 0 0 1 -6 -6Z M9 -3 q7 0 7 4 q0 4 -7 3'

export const SCENES3: Record<Scene3, () => ReactNode> = {
  // ---- De toverspiegel
  spiegel: () => (
    <>
      <Attic /><Witch x={146} s={1.15} wand={false} />
      <Mirror x={262} y={180} s={1.3}><Witch x={2} y={-24} s={0.6} flip look={MIRROR} glow wand={false} /></Mirror>
      <path d="M232 104 Q200 96 182 108" stroke="#a8e0c0" strokeWidth="7" fill="none" strokeLinecap="round" /><circle cx="180" cy="109" r="6" fill="#a8e0c0" />
      <path d="M318 182 q20 -20 44 -6 q16 10 30 6 v10 h-74z" fill="#e9e2ff" /><Spark x={226} y={60} s={0.6} c="#7be86a" /><Spark x={300} y={40} s={0.5} c="#7be86a" />
    </>
  ),
  omgekeerd: () => (
    <>
      <Sky stars={6} /><Ground />
      <g transform="translate(0 232) scale(1 -1)"><Tree x={130} h={112} /><Tree x={234} h={96} flip /></g>
      <path d="M130 60 l-16 -12 M130 60 v-18 M130 60 l14 -12 M234 76 l-14 -12 M234 76 v-16 M234 76 l14 -10" stroke={DARK} strokeWidth="5" strokeLinecap="round" />
      <Rain up /><Witch x={330} s={1.05} look={MIRROR} glow wandColor="#7be86a" />
      <ellipse cx="186" cy="182" rx="44" ry="12" fill="#3b2a78" /><Cat x={184} y={182} awake /><path d="M150 118 h46 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-22 l-8 8 v-8 h-16 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6z" fill="#fff" />
      <text x="173" y="137" textAnchor="middle" fontSize="13" fontWeight="700" fill="#5a2f9e" fontFamily="inherit">WOEF!</text>
    </>
  ),
  plafond: () => (
    <>
      <g transform="translate(0 200) scale(1 -1)"><Room /><Table x={150} y={172} w={110} h={40} /><Bottle x={186} y={132} /><path transform="translate(296 150)" d="M-14 -24 h6 v22 h18 v20 h-6 v-14 h-12 v14 h-6z" fill="#b9854a" /></g>
      <rect width="400" height="200" fill="#2fd0b0" opacity=".1" />
      {[[120, 16, 160], [172, 12, 190], [224, 17, 170], [278, 12, 195]].map(([hx, hy, r], i) => <path key={i} transform={`translate(${hx} ${hy}) rotate(${r})`} d="M-7 4 Q-9 -8 0 -8 Q9 -8 7 4 Q4 0 0 0 Q-4 0 -7 4Z" fill="#ff8fc7" />)}
      <path d="M96 200 V150" stroke="#5a3d2b" strokeWidth="3" /><path d="M78 132 L86 152 H106 L114 132Z" fill="#ffd45c" /><circle cx="96" cy="126" r="30" fill="#ffd45c" opacity=".12" />
      <Spark x={330} y={150} s={0.6} c="#7be86a" /><Spark x={60} y={60} s={0.5} c="#7be86a" />
    </>
  ),
  spiegelzaal: () => (
    <>
      <Sky tone="cave" moon={false} /><rect y="176" width="400" height="24" fill="#120c22" />
      {[82, 152, 222, 292, 362].map((mx) => <g key={mx} opacity=".28"><Mirror x={mx} y={120} s={0.5}><Witch x={0} y={-24} s={0.58} wand={false} happy /></Mirror></g>)}
      {[118, 190, 334].map((mx, i) => <Mirror key={mx} x={mx} y={186} s={0.9}><Witch x={0} y={-24} s={0.6} flip={i % 2 === 0} wand={false} happy /><path d={`M${i % 2 === 0 ? -6 : 3} -57 h4 v5 a2 2 0 0 1 -4 0z`} fill="#ff6fae" /></Mirror>)}
      <Mirror x={262} y={186} s={0.9} tint="#ffd45c"><Witch x={0} y={-24} s={0.6} wand={false} /></Mirror><Spark x={262} y={62} s={0.8} /><Spark x={296} y={90} s={0.4} />
    </>
  ),
  terug: () => (
    <>
      <Attic /><Witch x={124} s={0.95} />
      <Mirror x={214} y={180} s={1.3} tint="#7be86a"><Whirl x={0} y={-62} s={0.9} /></Mirror>
      <path d="M252 96 Q280 76 300 96 M250 120 Q280 108 302 126" stroke="#7be86a" strokeWidth="3" strokeDasharray="5 7" fill="none" strokeLinecap="round" />
      <Witch x={326} s={1.1} flip look={MIRROR} glow wand={false} /><path d="M322 120 L318 82" stroke="#2f7f6e" strokeWidth="8" strokeLinecap="round" /><Stone x={316} y={66} s={1.15} c="#8d8a99" />
    </>
  ),
  laken: () => (
    <>
      <Attic /><Mirror x={258} y={180} s={1.3} covered />
      <path d="M306 60 h56 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 h-40 l-12 12 l2 -12 h-6 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8z" fill="#fff" opacity=".95" />
      <text x="334" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2f7f6e" fontFamily="inherit">!lew gon</text>
      <Witch x={146} s={1.15} wand={false} happy /><Cat x={348} y={182} awake flip />
    </>
  ),

  // ---- Het huis op kippenpoten
  kippenhuis: () => (
    <>
      <Sky stars={6} /><Ground /><Tree x={40} h={110} /><Tree x={376} h={96} flip /><HenHut x={212} y={180} s={1.2} />
      <Witch x={322} s={0.9} flip look={BABA} wand={false} happy />
      {[[130, 186], [144, 190], [156, 184], [170, 191], [258, 190], [272, 186]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx="3" ry="2.2" fill="#ffd45c" />)}
    </>
  ),
  huisrent: () => (
    <>
      <rect width="400" height="200" fill="#120a24" />
      <g transform="rotate(-7 200 100)">
        <Room window={false} /><rect x="120" y="24" width="150" height="82" rx="8" fill="#150f38" stroke="#5a3d2b" strokeWidth="6" />
        <path d="M132 40 h60 M150 56 h90 M128 72 h70 M170 88 h86" stroke="#d9d2ff" strokeWidth="3" strokeLinecap="round" opacity=".5" />
        <path d="M228 106 V60 l-12 -14 M228 70 l12 -12" stroke={DARK} strokeWidth="6" strokeLinecap="round" fill="none" />
        <Bed x={282} y={166} s={1.1} rot={6} /><Cat x={290} y={146} s={0.8} awake />
      </g>
      {[[136, 120, 30], [184, 140, -24], [100, 60, 60]].map(([cx, cy, r], i) => <g key={i} className="hx-hover" style={{ animationDelay: `${i * 0.4}s` }}><path transform={`translate(${cx} ${cy}) rotate(${r}) scale(1.3)`} d={cup} fill="#fff" stroke="#ff6fae" strokeWidth="1.5" /></g>)}
    </>
  ),
  dakrit: () => (
    <>
      <Sky stars={12} /><Ground /><Tree x={372} h={132} flip /><Tree x={300} h={70} />
      <path d="M90 96 h34 M80 120 h40 M96 144 h30" stroke="#d9d2ff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <HenHut x={212} y={182} s={1.15} pose="run" />
      <path d="M246 62 Q200 30 150 50 M246 62 Q196 50 156 76" stroke="#c9a36b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M330 70 Q300 60 286 80" stroke={DARK} strokeWidth="7" fill="none" strokeLinecap="round" />
    </>
  ),
  kloof: () => (
    <>
      <Sky stars={8} /><rect x="236" y="150" width="120" height="50" fill="#2a1f55" />
      <path d="M262 170 h60 M254 186 h70" stroke="#4a3a8a" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <path d="M0 152 H262 L244 200 H0Z" fill={DARK} /><path d="M338 200 L350 158 H400 V200Z" fill={DARK} /><Tree x={380} h={80} y={160} flip />
      <HenHut x={150} y={156} s={1.05} pose="brake" />
      <circle cx="270" cy="160" r="3" fill="#8d8a99" /><circle cx="278" cy="176" r="2.4" fill="#8d8a99" /><circle cx="266" cy="190" r="2" fill="#8d8a99" />
      <path d="M236 146 q8 -6 14 0 M246 138 q6 -4 10 0" stroke="#d9d2ff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
    </>
  ),
  nest: () => (
    <>
      <Sky stars={10} /><path d="M40 200 Q200 70 380 200Z" fill={DARK} />
      <g className="hx-buck" style={{ animationDuration: '.5s' }}><HenHut x={196} y={122} s={0.95} pose="sit" /></g><Nest x={196} y={124} s={1.1} />
      <text x="118" y="70" fontSize="18" fontWeight="700" fill="#ffd45c" fontFamily="inherit">TOK!</text>
      <path d="M262 134 q14 -6 22 6 M276 122 q14 -4 20 8" stroke="#d9d2ff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".7" />
      <Egg x={316} y={176} s={0.95} c="#f6ecd6" dots="#e6c79a" rot={38} />
    </>
  ),
  kuikenhuis: () => (
    <>
      <Sky tone="dawn" moon={false} /><Ground fill="#2c1f52" y={178} /><Flyer x={316} y={48} s={0.42} flip /><Flyer x={236} y={30} s={0.34} flip />
      <HenHut x={170} y={184} s={1.05} />
      <path d="M262 186 a16 12 0 0 0 30 0 l-5 -6 l-5 5 l-5 -6 l-5 6 l-5 -5z" fill="#f6ecd6" />
      <g className="hx-hover" style={{ animationDuration: '1s' }}><HenHut x={318} y={186} s={0.42} smoke={false} /></g>
      <Cat x={366} y={186} s={0.8} awake /><Spark x={318} y={122} s={0.5} /><Spark x={346} y={140} s={0.4} />
    </>
  ),

  // ---- Het snoephuis
  snoephuis: () => (
    <>
      <Sky stars={8} /><Ground /><Tree x={40} h={104} /><Tree x={378} h={92} flip /><CandyHouse x={226} y={178} s={1.2} />
      <Lolly x={136} y={182} /><Lolly x={322} y={182} c="#4fb4ff" /><Lolly x={352} y={186} s={0.7} c="#ffe14d" c2="#ff8fc7" />
      <path d="M110 150 v32" stroke="#8a5a2b" strokeWidth="4" /><rect x="84" y="122" width="54" height="24" rx="4" fill="#fff" stroke="#ff6fae" strokeWidth="2.5" />
      <text x="111" y="139" textAnchor="middle" fontSize="12" fontWeight="700" fill="#e04b8f" fontFamily="inherit">GRATIS</text>
      <Pluisje x={280} y={182} s={0.8} /><path transform={at(280, 182, 0.8)} d="M-14 -4 Q-24 -10 -20 -26 Q-12 -22 -8 -24Z" fill="#0b0618" />
    </>
  ),
  stroop: () => (
    <>
      <Warm /><Lolly x={130} y={110} s={0.9} c="#4fb4ff" /><Lolly x={340} y={110} s={0.9} />
      {[[150, 0], [214, 0.3], [276, 0.6], [372, 0.9]].map(([lx, d], i) => (
        <path key={i} className="hx-flame" style={{ animationDuration: '1.8s', animationDelay: `${d}s`, transformOrigin: '50% 0%' }}
          d={`M${lx} 0 Q${lx - 14} 30 ${lx} 52 Q${lx + 16} 76 ${lx - 2} ${96 + (i % 2) * 20} q-8 8 2 14`} stroke="#0b0618" strokeWidth="6" fill="none" strokeLinecap="round" />
      ))}
      <Syrup y={158} />
      <path d="M196 170 q-2 -20 6 -22 q10 0 10 14 h18 q10 2 8 10z" fill="#5a2f9e" /><path d="M192 172 q24 -10 50 0" stroke="#ffd98a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M300 176 q-2 -14 6 -15 q8 0 8 10 h14 q8 2 6 7z" fill="#5a2f9e" opacity=".8" />
    </>
  ),
  koekmannen: () => (
    <>
      <Warm floor="#ffd0ec" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 50} y={i % 2 ? 172 : 186} width="50" height="14" fill="#ff8fc7" />)}
      <CandyCane x={104} y={172} s={1.6} /><CandyCane x={384} y={172} s={1.6} flip />
      <GingerMan x={156} y={184} s={1.25} /><GingerMan x={236} y={184} s={1.25} d={0.3} /><GingerMan x={316} y={184} s={1.25} d={0.6} />
    </>
  ),
  verzameling: () => (
    <>
      <Warm /><rect x="104" y="14" width="280" height="170" rx="8" fill="#4a2a1a" stroke="#8a5a2b" strokeWidth="5" />
      <path d="M108 72 H380 M108 128 H380" stroke="#8a5a2b" strokeWidth="6" />
      <Jar x={330} y={69} s={1.5} c="#ffe14d"><circle cx="-5" cy="-8" r="4" fill="#ffe14d" /><circle cx="4" cy="-10" r="4" fill="#c8f04f" /><circle cx="0" cy="-19" r="4" fill="#ffe14d" /><circle cx="6" cy="-3" r="3.5" fill="#ffe14d" /></Jar>
      <Spark x={356} y={30} s={0.6} /><Lolly x={150} y={70} s={0.8} /><Lolly x={184} y={70} s={0.8} c="#5fdc8a" /><Lolly x={236} y={70} s={0.8} c="#a77bff" />
      <g transform="translate(160 125)"><ellipse cy="-12" rx="14" ry="12" fill="#fff7fb" /><circle cx="6" cy="-28" r="9" fill="#fff7fb" /><path d="M2 -34 L0 -52 L8 -36Z M9 -35 L13 -52 L15 -34Z" fill="#fff7fb" /><circle cx="9" cy="-29" r="1.5" fill="#3b2a5a" /><circle cx="-13" cy="-8" r="4" fill="#ffe3ef" /></g>
      <g transform="translate(238 125)"><ellipse cy="-16" rx="15" ry="17" fill="#c98a4b" /><path d="M-12 -30 L-14 -40 L-5 -32Z M12 -30 L14 -40 L5 -32Z" fill="#c98a4b" /><circle cx="-6" cy="-22" r="5" fill="#ffe89a" /><circle cx="6" cy="-22" r="5" fill="#ffe89a" /><circle cx="-6" cy="-22" r="2" fill="#4a2a1a" /><circle cx="6" cy="-22" r="2" fill="#4a2a1a" /><path d="M-2 -17 h4 l-2 4z" fill="#ff9f43" /></g>
      <Lolly x={310} y={126} s={0.7} c="#ffa53b" /><CandyCane x={340} y={126} s={0.8} />
      <Pluisje x={230} y={180} s={1.25} sad /><path transform={at(230, 180, 1.25)} d="M-14 -4 Q-24 -10 -20 -26 Q-12 -22 -8 -24Z" fill="#0b0618" />
      <g transform={at(230, 180, 1.25)} stroke="#ff8fc7" strokeWidth="2" opacity=".7"><path d="M-10 -16 l8 -6 M-12 -8 l12 -8 M-8 0 l10 -8" /></g>
    </>
  ),
  zoetelief: () => (
    <>
      <Warm /><path d="M214 176 V70 a50 50 0 0 1 100 0 V176Z" fill="#1a0f1e" stroke="#ff8fc7" strokeWidth="5" /><Lolly x={140} y={120} s={0.9} c="#4fb4ff" /><Lolly x={366} y={120} s={0.9} c="#5fdc8a" />
      <Cloud x={284} y={86} s={0.62} c="#ffc4e6" />
      <g transform="translate(264 0) scale(1.3 1) translate(-264 0)"><Witch x={264} s={1.2} flip look={ZOET} wand={false} happy /></g>
      <path d="M252 122 L226 108" stroke="#ff8fc7" strokeWidth="8" strokeLinecap="round" /><g transform="rotate(-30 222 110)"><CandyCane x={218} y={112} s={0.9} flip /></g>
      <Spark x={170} y={60} s={0.9} c="#ff8fc7" /><Spark x={136} y={96} s={0.6} c="#fff" /><Spark x={190} y={130} s={0.7} c="#ff8fc7" /><Spark x={110} y={44} s={0.5} c="#fff" />
    </>
  ),
  gesmolten: () => (
    <>
      <Sky tone="storm" moon={false} /><Cloud x={120} y={20} s={1.5} /><Cloud x={300} y={14} s={1.8} /><Ground /><Rain />
      <ellipse cx="236" cy="184" rx="130" ry="15" fill="#ff8fc7" /><path d="M150 184 q30 -8 60 0 M250 188 q30 -6 60 0" stroke="#ffd0ec" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g transform="rotate(34 176 180)"><Lolly x={176} y={184} s={0.9} /></g><path d="M226 180 L252 150 L276 180Z" fill="#5a2f1c" /><path d="M232 174 q6 -6 10 0 q6 -6 10 0 q6 -6 12 0" stroke="#fff" strokeWidth="3" fill="none" />
      <g transform="translate(328 0) scale(1.3 1) translate(-328 0)"><Witch x={328} y={180} s={1} flip look={ZOET} wand={false} /></g><ellipse cx="328" cy="184" rx="30" ry="7" fill="#e39a1f" />
      <Pluisje x={134} y={184} s={1.1} />
    </>
  ),

  // ---- Klein als een mier
  krimp: () => (
    <>
      <Room window={false} /><rect y="150" width="400" height="50" fill="#2a180d" /><path d="M0 166 H400 M0 184 H400 M120 150 V166 M290 166 V184" stroke="#1a0f08" strokeWidth="2" />
      <rect x="104" y="0" width="22" height="156" fill="#6b4226" /><rect x="358" y="0" width="26" height="160" fill="#6b4226" />
      <path d="M160 18 h30 M150 40 h36 M166 62 h24" stroke="#d9d2ff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <g className="hx-hover"><g transform="translate(250 96) scale(4.6)"><path d="M-10 -22 H4 V2 Q18 2 18 12 V16 H-10Z" fill="#1c1132" stroke="#5a2f9e" strokeWidth=".8" strokeLinejoin="round" /><rect x="-10" y="-6" width="14" height="4" fill="#ff6fae" /><rect x="-5" y="-7" width="5" height="6" rx=".8" fill="#ffd45c" /></g></g>
      <g transform="rotate(86 150 176)"><Bottle x={150} y={182} s={0.9} c="#57b8ff" /></g><path d="M176 180 q-4 6 0 8 q4 -2 0 -8z" fill="#57b8ff" /><Spark x={196} y={160} s={0.4} c="#8ff7ff" />
    </>
  ),
  reuzenkat: () => (
    <>
      <Sky tone="inside" moon={false} /><rect y="182" width="400" height="18" fill="#1a0f2a" /><rect x="0" y="176" width="110" height="6" fill="#ffd45c" opacity=".55" />
      <path d="M150 20 L176 -60 L250 -10Z M330 -20 L400 -70 L400 30Z" fill="#07040f" /><ellipse cx="300" cy="64" rx="176" ry="118" fill="#07040f" />
      <ellipse cx="226" cy="80" rx="36" ry="32" fill="#ffe14d" /><ellipse cx="226" cy="80" rx="8" ry="28" fill="#07040f" /><circle cx="214" cy="66" r="6" fill="#fff" opacity=".8" />
      <path d="M306 74 q26 16 52 0" stroke="#8a7bb0" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M270 132 h24 l-12 12z" fill="#ff8fc7" /><path d="M282 144 q-12 14 -26 6 M282 144 q12 14 26 6" stroke="#8a7bb0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M240 130 L130 112 M240 140 L128 142 M244 150 L140 172" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      <g className="hx-hover" style={{ animationDuration: '1.2s' }}>
        <path d="M120 60 Q112 130 136 150 Q164 164 190 146 Q206 126 190 60Z" fill="#07040f" stroke="#2a1a40" strokeWidth="2" />
        <ellipse cx="160" cy="134" rx="14" ry="10" fill="#ff8fc7" /><circle cx="140" cy="116" r="6" fill="#ff8fc7" /><circle cx="158" cy="110" r="6" fill="#ff8fc7" /><circle cx="176" cy="116" r="6" fill="#ff8fc7" />
        <path d="M134 150 l-3 12 M158 158 l0 12 M182 150 l4 12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  ),
  slak: () => (
    <>
      <Sky stars={8} /><Grass /><Dew x={152} y={84} r={11} /><Dew x={296} y={100} r={14} /><Dew x={212} y={34} r={8} />
      <rect y="186" width="400" height="14" fill="#143a22" /><Mushroom x={350} y={192} s={2.3} /><Snail x={226} y={190} s={1.45} />
      <path d="M130 170 h22 M122 180 h18" stroke="#d9d2ff" strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
    </>
  ),
  plas: () => (
    <>
      <Sky stars={8} /><Grass c="#184a2c" c2="#22603a" /><ellipse cx="230" cy="192" rx="210" ry="30" fill="#234f8f" /><ellipse cx="300" cy="186" rx="26" ry="6" fill="#fff3b0" opacity=".6" />
      <path d="M96 150 Q240 172 392 122 M96 150 Q240 150 392 110 M96 150 Q240 190 392 136" stroke="#e9e2ff" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".9" />
      <circle cx="170" cy="158" r="3" fill="#bfe9ff" /><circle cx="250" cy="160" r="3" fill="#bfe9ff" /><circle cx="320" cy="142" r="3" fill="#bfe9ff" />
      <path d="M250 0 V50" stroke="#e9e2ff" strokeWidth="1.5" opacity=".8" /><Spider x={250} y={62} s={1.35} />
    </>
  ),
  bes: () => (
    <>
      <Sky stars={8} /><path d="M110 210 Q190 150 236 110 Q280 70 330 60 M236 110 L176 84 M200 140 L270 150 M290 76 L300 30" stroke="#4a2f1c" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[168, 76, -30], [282, 156, 20], [352, 64, 10], [140, 176, -50], [300, 18, -70], [246, 86, 40]].map(([lx, ly, r], i) => <path key={i} transform={`translate(${lx} ${ly}) rotate(${r})`} d="M0 0 Q14 -16 34 -4 Q16 12 0 0Z" fill={i % 2 ? '#2f9a5a' : '#3cb371'} />)}
      <Berry x={338} y={96} s={1.5} /><Raven x={196} y={66} s={1.7} />
    </>
  ),
  groot: () => (
    <>
      <Sky stars={10} /><Ground /><path d="M34 128 L60 4 L84 128Z" fill="#ffd45c" /><path d="M42 100 l34 -8 M47 74 l24 -7 M52 48 l14 -5" stroke="#f0a500" strokeWidth="4" strokeLinecap="round" />
      <Cloud x={62} y={44} s={0.8} c="#4a4470" /><path d="M54 24 L60 4 L66 26Z" fill="#ffd45c" /><Spark x={60} y={2} s={0.5} c="#fff" />
      <Hut x={250} s={0.85} />
      <g fill="#2f7a44"><circle cx="150" cy="160" r="18" /><circle cx="170" cy="150" r="16" /><circle cx="186" cy="164" r="16" /><rect x="134" y="160" width="68" height="18" rx="8" /></g>
      <circle cx="152" cy="156" r="4" fill="#e0304f" /><circle cx="176" cy="148" r="4" fill="#e0304f" /><circle cx="186" cy="166" r="4" fill="#e0304f" />
      <Witch x={336} s={0.95} flip wand={false} /><Snail x={130} y={186} s={0.45} />
    </>
  ),

  // ---- De dromendief
  bedtijd: () => (
    <>
      <Sky stars={22} /><Hut x={300} y={214} s={0.85} smoke={false} /><Hut x={170} y={222} s={0.7} smoke={false} />
      <Cloud x={130} y={146} s={0.5} c="#4a4470" /><Cloud x={240} y={126} s={0.45} c="#4a4470" /><Cloud x={150} y={50} s={0.5} c="#4a4470" />
      <Bed x={206} y={92} s={1.2} rot={-8} /><Star x={270} y={64} s={0.5} /><Star x={140} y={96} s={0.4} d={0.5} />
    </>
  ),
  droomland: () => (
    <>
      <Sky tone="dream" stars={14} moon={false} />
      <path d="M210 180 Q290 20 384 180Z" fill="#ff8fc7" /><path d="M250 120 q40 -14 84 0 M232 150 q60 -18 124 0 M270 90 q26 -10 48 0" stroke="#e04b8f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M300 180 Q350 80 410 180Z" fill="#8fd3ff" /><path d="M330 150 q30 -10 60 0" stroke="#5fa8e0" strokeWidth="5" fill="none" strokeLinecap="round" />
      <CloudFloor y={178} /><PillowTree x={130} y={170} s={0.9} /><PillowTree x={226} y={172} s={0.7} />
      {[[170, 50, 12], [110, 84, 9], [250, 36, 8], [60, 40, 10]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill="none" stroke="#fff" strokeWidth="1.5" opacity=".55" />)}
      <Spark x={176} y={150} s={0.4} /><Spark x={204} y={136} s={0.4} /><Spark x={236} y={118} s={0.4} />
    </>
  ),
  nachtmerries: () => (
    <>
      <Sky tone="storm" moon={false} /><Cloud x={200} y={24} s={2.4} c="#0b0618" /><Eyes x={150} y={30} /><Eyes x={260} y={40} d={1.2} />
      <CloudFloor y={184} c="#3b2d78" />
      <Monster x={150} y={176} s={1.25} /><Monster x={236} y={182} s={1.6} c="#2f9a8f" flip d={0.3} /><Monster x={328} y={176} s={1.15} c="#c84b7a" d={0.6} /><Monster x={290} y={104} s={0.8} c="#5a6fe0" d={0.9} />
    </>
  ),
  potten: () => (
    <>
      <Sky tone="cave" moon={false} /><path d="M100 72 H400 M100 128 H400" stroke="#5a3d2b" strokeWidth="7" /><rect y="180" width="400" height="20" fill="#120c22" />
      {[[128, 68, '#ff8fc7'], [170, 68, '#8fd3ff'], [300, 68, '#ffd45c'], [342, 68, '#b9f09a'], [380, 68, '#ff8fc7'], [126, 124, '#ffd45c'], [300, 124, '#a77bff'], [344, 124, '#8fd3ff'], [130, 180, '#b9f09a'], [320, 180, '#ff8fc7'], [362, 180, '#ffd45c']].map(([jx, jy, c], i) => <Jar key={i} x={jx as number} y={jy as number} c={c as string} d={i * 0.2} />)}
      <Jar x={226} y={180} s={2.6} c="#fff"><g className="hx-hover" style={{ animationDuration: '2s' }}><Pluisje x={-1} y={-5} s={0.42} /></g></Jar>
      <Spark x={262} y={86} s={0.6} c="#fff" /><Spark x={190} y={100} s={0.5} c="#ff8fc7" />
    </>
  ),
  geeuwelda: () => (
    <>
      <Sky tone="cave" moon={false} /><rect y="180" width="400" height="20" fill="#120c22" /><path d="M100 110 H210" stroke="#5a3d2b" strokeWidth="7" />
      <Jar x={122} y={106} c="#ff8fc7" /><Jar x={160} y={106} c="#8fd3ff" /><Jar x={196} y={106} c="#ffd45c" /><Jar x={140} y={180} c="#b9f09a" /><Jar x={184} y={180} c="#a77bff" />
      <Witch x={290} y={182} s={1.3} flip look={GEEUW} hat="night" yawn wand={false} />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".9"><path d="M232 70 h14 l-14 16 h14" /><path d="M212 46 h10 l-10 12 h10" strokeWidth="2.5" /><path d="M198 28 h7 l-7 8 h7" strokeWidth="2" /></g>
      <path d="M344 162 H384 L378 182 H350Z" fill="#e0304f" /><path d="M352 162 l3 20 M364 162 v20 M376 162 l-3 20" stroke="#fff" strokeWidth="3" />
      {[[350, 156], [360, 150], [370, 156], [378, 152], [364, 158]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r="5" fill="#fff6c9" />)}
    </>
  ),
  slaap: () => (
    <>
      <Sky tone="dream" stars={20} moon={false} /><CloudFloor y={182} />
      <Pillow x={236} y={132} s={2.6} c="#ff8fc7" rot={62} />
      <g transform="translate(258 180) rotate(-24)"><Witch x={0} y={0} s={1.2} look={GEEUW} hat="night" wand={false} asleep /></g>
      <circle cx="262" cy="84" r="5" fill="#fff" opacity=".85" /><circle cx="278" cy="68" r="8" fill="#fff" opacity=".85" /><circle cx="322" cy="46" r="36" fill="#fff" opacity=".92" /><Pancakes x={322} y={64} s={0.62} />
      <Wisp x={130} y={60} c="#ff8fc7" /><Wisp x={176} y={34} c="#ffd45c" d={0.4} /><Wisp x={106} y={104} c="#8ff7ff" d={0.8} /><Wisp x={226} y={70} c="#b9f09a" d={1.2} /><Wisp x={60} y={40} c="#a77bff" d={0.6} />
    </>
  ),

  // ---- De kattenkoningin
  kattenrij: () => (
    <>
      <Sky stars={8} /><Ground /><Hut x={126} s={0.7} /><Tree x={40} h={96} />
      <path d="M330 200 Q360 120 420 130 V200Z" fill="#1d1640" /><circle cx="384" cy="164" r="13" fill="#ffd45c" opacity=".8" />
      <WalkCat x={176} y={186} /><WalkCat x={222} y={182} c="#e08a3c" d={0.2} /><WalkCat x={268} y={186} c="#b9b3cc" d={0.4} /><WalkCat x={312} y={180} c="#f6ecd6" d={0.6} /><WalkCat x={350} y={174} s={0.8} c="#6c6978" d={0.8} />
      <path d="M352 96 q-6 8 0 16 M364 90 q-8 12 0 26" stroke="#ffe89a" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  kattenpaleis: () => (
    <>
      <Warm />
      {[112, 386].map((px) => <g key={px}><rect x={px - 9} y="0" width="18" height="172" fill="#c9a36b" />{[20, 50, 80, 110, 140].map((yy) => <path key={yy} d={`M${px - 9} ${yy} l18 8`} stroke="#8a6220" strokeWidth="2" />)}</g>)}
      <path d="M252 176 V90 a40 40 0 0 1 80 0 V176Z" fill="#7a1638" stroke="#ffd45c" strokeWidth="4" /><Cushion x={292} y={170} s={1.5} c="#a77bff" />
      <Miauwra x={292} y={160} s={1.05} flip bell />
      <ellipse cx="180" cy="176" rx="34" ry="8" fill="#d9d2ff" /><ellipse cx="180" cy="174" rx="28" ry="5" fill="#fff" /><path d="M180 174 V136 M180 138 q-16 0 -16 20 M180 138 q16 0 16 20" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
      <SitCat x={136} y={190} blank /><SitCat x={228} y={192} c="#e08a3c" blank s={0.9} /><SitCat x={356} y={190} c="#8d8a99" blank flip s={0.9} /><Cushion x={352} y={150} s={0.6} c="#ff6fae" />
    </>
  ),
  snorharen: () => (
    <>
      <Warm /><Miauwra x={312} y={184} s={1.5} flip /><Bell x={236} y={100} s={1.4} ring />
      <Cushion x={160} y={190} s={1.2} c="#a77bff" /><SitCat x={160} y={184} s={1.4} blank />
    </>
  ),
  lichtje: () => (
    <>
      <Warm /><path d="M40 148 L276 50 L280 64 L46 160Z" fill="#fff3b0" opacity=".22" /><Wisp x={280} y={56} c="#fff3b0" />
      <g transform="rotate(-26 244 150)"><Miauwra x={236} y={164} s={1.1} /></g>
      <Cushion x={346} y={176} s={1.3} c="#a77bff" /><path d="M196 150 q-10 6 -8 16 M210 160 q-8 6 -6 14" stroke="#d9d2ff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".6" />
    </>
  ),
  belpakken: () => (
    <>
      <Warm /><Bell x={196} y={172} s={2.1} /><Spark x={166} y={110} s={0.6} /><Spark x={232} y={120} s={0.5} />
      <Miauwra x={326} y={182} s={1.25} flip /><path d="M276 104 l-12 -4 M276 112 l-13 2 M277 120 l-11 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <SitCat x={130} y={186} c="#8d8a99" blank s={0.9} /><SitCat x={258} y={190} c="#f6ecd6" blank s={0.7} />
    </>
  ),
  schoot: () => (
    <>
      <Warm /><circle cx="140" cy="104" r="44" fill="#150f38" stroke="#c9a36b" strokeWidth="6" /><circle cx="156" cy="88" r="9" fill="#fff3b0" />
      <WalkCat x={128} y={136} s={0.6} /><WalkCat x={156} y={140} s={0.5} c="#e08a3c" d={0.3} />
      <Cushion x={280} y={176} s={2.3} c="#a77bff" /><Miauwra x={270} y={168} s={1.2} happy />
      <SitCat x={306} y={166} s={0.85} c="#8d8a99" glad /><path d="M276 92 q-3 7 0 10 q3 -3 0 -10z" fill="#57b8ff" />
      <path d="M330 110 q6 -8 12 0 q6 -8 12 0 q0 10 -12 18 q-12 -8 -12 -18z" fill="#ff6fae" opacity=".9" />
    </>
  ),

  // ---- De Opperheks
  zwartebrief: () => (
    <>
      <Room /><path d="M120 176 V70 H236 V176Z" fill="#3a3550" /><path d="M110 70 H246 V58 H110Z" fill="#5b5478" /><path d="M140 176 V112 a38 38 0 0 1 76 0 V176Z" fill="#0b0618" />
      <path d="M150 0 H206 V58 H150Z" fill="#3a3550" /><circle cx="170" cy="150" r="2" fill="#6c6978" /><circle cx="190" cy="136" r="1.6" fill="#6c6978" /><circle cx="184" cy="160" r="2" fill="#6c6978" />
      <g className="hx-hover"><Envelope x={236} y={92} s={0.95} rot={-14} /></g><path d="M196 130 q14 -8 22 -22" stroke="#6c6978" strokeWidth="2" strokeDasharray="4 6" fill="none" strokeLinecap="round" />
      <Witch x={306} s={1.2} flip wand={false} /><Cat x={254} y={182} awake />
    </>
  ),
  burcht: () => (
    <>
      <Sky tone="storm" moon={false} /><Cloud x={50} y={22} s={1.2} /><Cloud x={372} y={14} s={1.1} /><Bolt x={96} y={96} s={1.2} /><Bolt x={366} y={110} s={1.4} d={0.8} />
      <path d="M110 200 V70 h20 v-14 h20 v14 h20 v-14 h20 v14 h20 v-14 h20 v14 h20 v-14 h20 v14 h20 v-14 h20 v14 h20 V200Z" fill="#120c22" />
      <path d="M176 200 V132 a44 44 0 0 1 88 0 V200Z" fill="#05030a" /><path d="M190 200 V106 M206 200 V94 M220 200 V90 M234 200 V94 M250 200 V106 M176 150 H264 M176 174 H264" stroke="#3a3550" strokeWidth="3" />
      <Gargoyle x={144} y={56} /><Gargoyle x={220} y={56} s={1.25} alive /><Gargoyle x={296} y={56} flip />
      <Ground y={188} />
    </>
  ),
  heksenraad: () => (
    <>
      <StoneWall c="#1d0a14" line="#33131f" />
      {[[122, JUF], [182, KIDS[1]], [320, BABA], [376, KIDS[2]]].map(([cx, look], i) => (
        <g key={i}><rect x={(cx as number) - 22} y="44" width="44" height="134" rx="10" fill="#2a0f1c" stroke="#5c0c24" strokeWidth="3" /><Witch x={cx as number} y={152} s={0.62} flip={i < 2 ? false : true} wand={false} look={look as object} /><rect x={(cx as number) - 26} y="150" width="52" height="28" rx="4" fill="#3a1424" /></g>
      ))}
      <rect x="218" y="4" width="66" height="174" rx="12" fill="#2a0f1c" stroke="#ffd45c" strokeWidth="3" />
      <Witch x={251} y={150} s={0.98} look={OPPER} hat="tall" glow wandColor="#ff4a3d" /><rect x="212" y="148" width="78" height="30" rx="4" fill="#3a1424" stroke="#ffd45c" strokeWidth="2" />
    </>
  ),
  kerker: () => (
    <>
      <StoneWall c="#0f0a1e" line="#1c1433" /><Vonkje x={296} y={164} s={1.5} flip /><Bars x={214} y={26} w={168} h={150} n={7} />
      <Flame x={236} y={176} s={0.5} c="#ff8a2b" /><path d="M214 100 q10 -6 0 -14" stroke="#ff8a2b" strokeWidth="6" fill="none" strokeLinecap="round" />
      <Ghost x={126} y={70} s={1} mood="glad" /><path d="M186 0 V46" stroke="#e9e2ff" strokeWidth="1.5" opacity=".8" /><Spider x={186} y={56} s={0.85} />
      <Witch x={150} y={180} s={0.95} hat={false} wand={false} happy />
    </>
  ),
  eindstrijd: () => (
    <>
      <StoneWall c="#1d0a14" line="#33131f" />
      <Witch x={336} y={180} s={1.2} flip look={OPPER} hat="tall" glow wandColor="#1a1030" />
      {[[262, 70, 1], [232, 110, 0.7], [270, 136, 0.8]].map(([sx, sy, s], i) => <g key={i}><Spark x={sx} y={sy} s={(s as number) * 1.3} c="#b06bff" /><Spark x={sx} y={sy} s={s as number} c="#0b0618" /></g>)}
      <Spark x={204} y={84} s={0.9} c="#bfe6ff" /><Spark x={186} y={124} s={0.7} c="#bfe6ff" /><path d="M150 112 L206 86" stroke="#bfe6ff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      <Witch x={136} y={180} s={0.85} look={VRIES} wandColor="#ffffff" /><Vonkje x={196} y={184} s={0.95} fire /><Ghost x={176} y={48} s={0.85} mood="boo" />
    </>
  ),
  grootfeest: () => (
    <>
      <StoneWall /><Bunting />
      {[[110, 70, '#ff8fc7'], [200, 52, '#ffe14d'], [340, 74, '#8ff7ff'], [150, 110, '#b9f09a']].map(([sx, sy, c], i) => <Spark key={i} x={sx as number} y={sy as number} s={0.8} c={c as string} />)}
      <Table x={150} y={180} w={150} h={40} /><Pancakes x={226} y={140} s={1.25} />
      <Witch x={136} y={182} s={1} wand={false} happy /><Witch x={338} y={182} s={1.05} flip look={OPPER} hat="tall" wand={false} happy />
      <Vonkje x={278} y={186} s={0.7} flip /><Ghost x={270} y={64} s={0.8} mood="glad" />
    </>
  ),
}
