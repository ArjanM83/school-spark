// The stories. There are three story lines (worlds), each a mode of its
// own: the Heksenbos (heks), the Elfendorp (elf, Christmas elves) and the
// Eenhoornvallei (eenhoorn). A story has five chapters; every chapter
// is a piece of text, a drawing (scene) and a task of a few sums. The text
// may use {naam} (the player) and {eenhoorn} (the player's unicorn); it
// never says he or she about them.
//
// The server stores the story key with the round ("story" in the round's
// settings), so never rename a key; a key is unique over all worlds. A
// story opens when the one before it in its world was played to the end,
// so a later story may build on an earlier one (the last one of a world
// brings back friends from the stories before it).
//
// The stories of the Heksenbos are in book1.ts (1 to 6), book2.ts (7 to
// 13) and book3.ts (14 to 20); their drawings in scenes1.tsx, scenes2.tsx
// and scenes3.tsx. The other worlds have a folder of their own (../elf,
// ../eenhoorn) with book.ts, scenes.tsx and Parts.tsx. To add a story:
// append it to the (last) book of its world, draw its scenes, and add the
// new scene and icon names to the types below. To add a world: a folder
// like ../elf, an entry in WORLDS here, the mode in game.StoryModes on
// the server and a theme in app.css (.hx-page.<theme>).

import type { Player, Progress } from '../../../lib/api'
import { BOOK1 } from './book1'
import { BOOK2 } from './book2'
import { BOOK3 } from './book3'
import { BOOK_ELF } from '../elf/book'
import { BOOK_EENHOORN } from '../eenhoorn/book'
import { sfx } from '../../../lib/sound'

export type Scene1 =
  | 'bos' | 'vleermuizen' | 'huisje' | 'ketel' | 'heks' | 'sterren'
  | 'moeras' | 'spin' | 'flesjes' | 'roeren' | 'bezem' | 'regenboog'
  | 'sporen' | 'toren' | 'trap' | 'kooi' | 'vuur' | 'thuis'
  | 'bezemboom' | 'bezemwild' | 'onweer' | 'raven' | 'race' | 'vijver'
  | 'hoed' | 'poort' | 'feest' | 'kaarsen' | 'duel' | 'zon'
  | 'brief' | 'zweef' | 'steen' | 'boek' | 'storm' | 'vriend'

export type Scene2 =
  | 'ei' | 'vonkje' | 'schaduw' | 'lava' | 'moeder' | 'drakenvlucht'
  | 'post' | 'vliegles' | 'drankles' | 'kelder' | 'examen' | 'diploma'
  | 'sneeuwbos' | 'sneeuwpoppen' | 'ijsmeer' | 'ijspaleis' | 'vriezelda' | 'chocomel'
  | 'kasteel' | 'harnassen' | 'spookzaal' | 'spookje' | 'spokenraad' | 'gil'
  | 'klok' | 'babyheks' | 'babybezem' | 'tandwielen' | 'twaalf' | 'speen'
  | 'strand' | 'wier' | 'inktvis' | 'schelpen' | 'zeeheks' | 'zeeklaar'
  | 'bakken' | 'oven' | 'taartrolt' | 'tent' | 'kaarsjes' | 'jarig'

export type Scene3 =
  | 'spiegel' | 'omgekeerd' | 'plafond' | 'spiegelzaal' | 'terug' | 'laken'
  | 'kippenhuis' | 'huisrent' | 'dakrit' | 'kloof' | 'nest' | 'kuikenhuis'
  | 'snoephuis' | 'stroop' | 'koekmannen' | 'verzameling' | 'zoetelief' | 'gesmolten'
  | 'krimp' | 'reuzenkat' | 'slak' | 'plas' | 'bes' | 'groot'
  | 'bedtijd' | 'droomland' | 'nachtmerries' | 'potten' | 'geeuwelda' | 'slaap'
  | 'kattenrij' | 'kattenpaleis' | 'snorharen' | 'lichtje' | 'belpakken' | 'schoot'
  | 'zwartebrief' | 'burcht' | 'heksenraad' | 'kerker' | 'eindstrijd' | 'grootfeest'

export type SceneElf =
  | 'e_dorp' | 'e_dennen' | 'e_uil' | 'e_sneeuwpop' | 'e_post' | 'e_kerstman'
  | 'e_machine' | 'e_band' | 'e_robots' | 'e_tandwielen' | 'e_hendel' | 'e_klaar'
  | 'e_stal' | 'e_springen' | 'e_zweven' | 'e_mist' | 'e_vlucht' | 'e_voorop'
  | 'e_boomdonker' | 'e_sporen' | 'e_ijsgrot' | 'e_grom' | 'e_piek' | 'e_boomlicht'
  | 'e_voorraad' | 'e_glijden' | 'e_berensporen' | 'e_schotsen' | 'e_mamabeer' | 'e_berenknuffel'
  | 'e_laden' | 'e_opstijgen' | 'e_daken' | 'e_storm' | 'e_laatste' | 'e_kerstfeest'

export type SceneEenhoorn =
  | 'u_vallei' | 'u_klaprozen' | 'u_beek' | 'u_berg' | 'u_lijmen' | 'u_regenboog'
  | 'u_stip' | 'u_uil' | 'u_vuurvliegjes' | 'u_maanmeer' | 'u_maanbloem' | 'u_glinster'
  | 'u_vlinder' | 'u_trap' | 'u_wolken' | 'u_donder' | 'u_bal' | 'u_kasteelfeest'
  | 'u_vosje' | 'u_egel' | 'u_eekhoorn' | 'u_hert' | 'u_donkerbos' | 'u_vossenhol'
  | 'u_droog' | 'u_grot' | 'u_vleermuisjes' | 'u_draakje' | 'u_stenen' | 'u_waterval'
  | 'u_koningin' | 'u_optocht' | 'u_vallend' | 'u_wolkdek' | 'u_wens' | 'u_wensfeest'

export type SceneKey = Scene1 | Scene2 | Scene3 | SceneElf | SceneEenhoorn

export type Icon1 =
  | 'doorn' | 'vleermuis' | 'slot' | 'poot' | 'spreuk' | 'paddenstoel' | 'web' | 'flesje' | 'lepel'
  | 'hoef' | 'raaf' | 'trede' | 'vlam' | 'blad' | 'bezem' | 'bliksem' | 'ster' | 'hoed' | 'kom'
  | 'kaars' | 'lichtje' | 'pan' | 'boek'

export type Icon2 =
  | 'tak' | 'wolk' | 'steen' | 'draak' | 'hoepel' | 'sneeuwvlok' | 'sneeuwbal' | 'ijs' | 'ijspegel' | 'ijsstraal'
  | 'helm' | 'roep' | 'spook' | 'klok' | 'kikker' | 'tandwiel' | 'sleutel' | 'luchtbel' | 'wier' | 'arm' | 'schelp' | 'golf'
  | 'ei' | 'slagroom' | 'taartpunt' | 'kaarsje' | 'omkeer' | 'spiegel' | 'mais' | 'kopje' | 'teugel'
  | 'lolly' | 'stroop' | 'koekman' | 'zuurtje' | 'suiker' | 'laars' | 'slak' | 'bes'
  | 'kussen' | 'monster' | 'potje' | 'gaap' | 'staart' | 'kat' | 'bel' | 'steenkop' | 'tralie'

export type IconElf = 'lijstje' | 'den' | 'uil' | 'beer' | 'cadeau' | 'wortel' | 'lantaarn' | 'hendel' | 'raadsel'

export type IconEenhoorn = 'boogje' | 'bloem' | 'hart' | 'maanbloem' | 'vlinder' | 'noot' | 'druppel' | 'eikel' | 'kristal' | 'hoorn'

export type TaskIcon = Icon1 | Icon2 | IconElf | IconEenhoorn

export type Chapter = {
  scene: SceneKey
  title: string
  text: string[]
  task: string // what the sums do, with the number in it
  icon: TaskIcon
  sums: number
}

export type Story = {
  key: string
  title: string
  teaser: string
  chapters: Chapter[]
  ending: { scene: SceneKey; title: string; text: string[] }
}

// A world is a story line: a mode of its own, with its own look (theme, a
// class next to hx-page), its own sounds and its own list of stories.
export type World = {
  mode: 'heks' | 'elf' | 'eenhoorn'
  title: string // "Het Heksenbos"
  name: string // "Heksenbos", after "Speelt"
  theme: string
  cover: SceneKey
  heading: string
  intro: string
  banner: string // on the card between the games
  stories: Story[]
  page: () => void // the sound of a new page of the story
  wrong?: () => void // a sound after a wrong answer
}

export const WORLDS: World[] = [
  {
    mode: 'heks', title: 'Het Heksenbos', name: 'Heksenbos', theme: '', cover: 'bezem',
    heading: 'Durf jij het Heksenbos in?',
    intro: 'Kies een verhaal. Na elk stukje verhaal maak je een paar sommen. Jouw sommen zijn sterker dan de spreuken van heks Grimmelda!',
    banner: 'Spannende verhalen over heks Grimmelda. Durf jij?',
    stories: [...BOOK1, ...BOOK2, ...BOOK3],
    page: () => sfx.spooky(), wrong: () => sfx.cackle(),
  },
  {
    mode: 'elf', title: 'Het Elfendorp', name: 'Elfendorp', theme: 'elf', cover: 'e_voorop',
    heading: 'Help jij de elfjes van de Kerstman?',
    intro: 'Kies een verhaal. Na elk stukje verhaal maak je een paar sommen. Met jouw sommen redden de elfjes het kerstfeest!',
    banner: 'Kerstverhalen over de elfjes van de Kerstman, rendier Vlok en ijsbeertje Bolle.',
    stories: BOOK_ELF,
    page: () => sfx.jingle(),
  },
  {
    mode: 'eenhoorn', title: 'De Eenhoornvallei', name: 'Eenhoornvallei', theme: 'eenhoorn', cover: 'u_regenboog',
    heading: 'Ga je mee naar de Eenhoornvallei?',
    intro: 'Kies een verhaal. Na elk stukje verhaal maak je een paar sommen. Met jouw sommen help je de eenhoorns en de dieren van het bos!',
    banner: 'Verhalen over eenhoorns en de dieren van het bos: veulentje Stip, vosje Roest en draakje Sproet.',
    stories: BOOK_EENHOORN,
    page: () => sfx.shimmer(),
  },
]

export const worldOf = (mode: string | undefined) => WORLDS.find((w) => w.mode === mode)

// Every story of every world.
export const STORIES: Story[] = WORLDS.flatMap((w) => w.stories)

export const storyByKey = (key: string | undefined) => STORIES.find((s) => s.key === key)

// The number of right answers a story asks.
export const storySums = (s: Story) => s.chapters.reduce((n, c) => n + c.sums, 0)

// fill puts the player and the unicorn in a line of text.
export const fill = (text: string, naam: string, eenhoorn: string) =>
  text.replaceAll('{naam}', naam).replaceAll('{eenhoorn}', eenhoorn)

export const storyRoute = (playerId: number, mode: string, story?: string) => `p/${playerId}/rekenen/tafels/spel/${mode}${story ? `/${story}` : ''}`

// storyOpen: may this player start story number i of a world? The first
// one is always open, the others after the story before them; a parent
// may play them all.
export function storyOpen(player: Player, progress: Progress | null, world: World, i: number): boolean {
  return i === 0 || player.role === 'ouder' || !!progress?.stories?.[world.stories[i - 1].key]
}

// The number of stories of a world this player played to the end.
export const storiesDone = (progress: Progress | null, world: World) => world.stories.filter((s) => progress?.stories?.[s.key]).length
