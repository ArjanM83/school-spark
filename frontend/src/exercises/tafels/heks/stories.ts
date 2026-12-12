// The stories of the Heksenbos. A story has five chapters; every chapter
// is a piece of text, a drawing (scene) and a task of a few sums. The text
// may use {naam} (the player) and {eenhoorn} (the player's unicorn); it
// never says he or she about them.
//
// The server stores the story key with the round ("story" in the round's
// settings), so never rename a key. A story opens when the one before it
// was played to the end, so a later story may build on an earlier one
// (the last one brings back friends from the stories before it).
//
// The stories are in book1.ts (1 to 6), book2.ts (7 to 13) and book3.ts
// (14 to 20); their drawings in scenes1.tsx, scenes2.tsx and scenes3.tsx.
// To add a story: append it to the last book, draw its scenes, and add
// the new scene and icon names to the types below.

import type { Player, Progress } from '../../../lib/api'
import { BOOK1 } from './book1'
import { BOOK2 } from './book2'
import { BOOK3 } from './book3'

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

export type SceneKey = Scene1 | Scene2 | Scene3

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

export type TaskIcon = Icon1 | Icon2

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

export const STORIES: Story[] = [...BOOK1, ...BOOK2, ...BOOK3]

export const storyByKey = (key: string | undefined) => STORIES.find((s) => s.key === key)

// The number of right answers a story asks.
export const storySums = (s: Story) => s.chapters.reduce((n, c) => n + c.sums, 0)

// fill puts the player and the unicorn in a line of text.
export const fill = (text: string, naam: string, eenhoorn: string) =>
  text.replaceAll('{naam}', naam).replaceAll('{eenhoorn}', eenhoorn)

export const heksRoute = (playerId: number, story?: string) => `p/${playerId}/rekenen/tafels/spel/heks${story ? `/${story}` : ''}`

// storyOpen: may this player start story number i? The first one is always
// open, the others after the story before them; a parent may play them all.
export function storyOpen(player: Player, progress: Progress | null, i: number): boolean {
  return i === 0 || player.role === 'ouder' || !!progress?.stories?.[STORIES[i - 1].key]
}
