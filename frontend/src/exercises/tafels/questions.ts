// Picking the next times sum, in two steps: first a table, then a sum of
// that table. A table that still needs work comes up more often than one
// that is mastered, but only a little; within a table the sums that are
// still tricky, or never asked, come up more often. The last few sums are
// not repeated right away.
import type { Cell } from '../../lib/api'

export type Sum = { a: number; t: number; item: string }

export const sum = (a: number, t: number): Sum => ({ a, t, item: `${a}x${t}` })

export function parseItem(item: string): Sum {
  const [a, t] = item.split('x').map(Number)
  return sum(a, t)
}

// missesDigit: the right answer, not typed to the end ("1" for 4 x 4, when
// the 6 did not come through). OK then does not hand in the answer but asks
// for the digit: it counts neither as right nor as wrong, and the sum stays.
// The server has the same rule (game.MissingDigit).
export function missesDigit(given: string, s: Sum): boolean {
  const right = String(s.a * s.t)
  return given !== '' && given.length < right.length && right.startsWith(given)
}

// How often a sum comes up within its table, by mastery level.
const WEIGHT: Record<string, number> = { lastig: 4, oefenen: 2.5, nieuw: 2, goed: 1, super: 0.5 }
const WEIGHT_MIN = WEIGHT.super
const WEIGHT_MAX = WEIGHT.lastig

// FOCUS is how far the share of a table moves with what is left to learn
// in it. A mastered table (every sum super) weighs 1, a table with only
// tricky sums 1 + FOCUS. With 1.5 the weakest of two tables gets 50 to
// about 70 percent of the sums, never more: the mastered table stays in.
const FOCUS = 1.5

type Entry = { s: Sum; w: number }

// tableWeights: the weight of each chosen table, from the mastery of its
// ten sums (0 = all super, 1 = all lastig).
export function tableWeights(tables: number[], cells: Cell[]): Map<number, number> {
  const level = new Map(cells.map((c) => [c.item, c.level]))
  const out = new Map<number, number>()
  for (const t of tables) {
    let total = 0
    for (let a = 1; a <= 10; a++) total += WEIGHT[level.get(`${a}x${t}`) ?? 'nieuw']
    const need = (total / 10 - WEIGHT_MIN) / (WEIGHT_MAX - WEIGHT_MIN)
    out.set(t, 1 + FOCUS * need)
  }
  return out
}

function draw<T>(list: T[], weight: (x: T) => number, random: () => number): T {
  const total = list.reduce((n, x) => n + weight(x), 0)
  let r = random() * total
  for (const x of list) {
    r -= weight(x)
    if (r <= 0) return x
  }
  return list[list.length - 1]
}

export function makePicker(tables: number[], cells: Cell[], random: () => number = Math.random) {
  const level = new Map(cells.map((c) => [c.item, c.level]))
  const share = tableWeights(tables, cells)
  const pool = new Map<number, Entry[]>()
  for (const t of tables) {
    const list: Entry[] = []
    for (let a = 1; a <= 10; a++) {
      const s = sum(a, t)
      list.push({ s, w: WEIGHT[level.get(s.item) ?? 'nieuw'] })
    }
    pool.set(t, list)
  }
  const recent: string[] = []
  return function next(): Sum {
    // A table has ten sums and at most four are held back, so every table
    // always has a sum to give.
    const block = recent.slice(-4)
    const t = draw(tables, (x) => share.get(x) ?? 1, random)
    const choices = (pool.get(t) ?? []).filter((p) => !block.includes(p.s.item))
    const pick = draw(choices, (p) => p.w, random).s
    recent.push(pick.item)
    return pick
  }
}

// The colour of a sum on the maps, by its recent time (recent_ms): 1 green
// (within the time of the tests), 2 yellow (within that of the
// sneldiploma), 3 orange, 4 red, 0 not answered right yet. The child's
// tafelkaart and the parent's tijdkaart use the same steps, and the same
// colours (--map-0 to --map-4 in app.css).
export type Shade = 0 | 1 | 2 | 3 | 4
const FAST_MS = 2500
const NEAR_MS = 4500
const BAD_MS = 8000

// tenths: the time as the time map shows it ("2,5" is green).
const tenths = (ms: number) => Math.round(ms / 100)

export function shadeOf(ms: number): Shade {
  if (!ms) return 0
  if (tenths(ms) <= tenths(FAST_MS)) return 1
  if (tenths(ms) <= tenths(NEAR_MS)) return 2
  if (tenths(ms) <= tenths(BAD_MS)) return 3
  return 4
}

// missed: a mistake among the latest answers, the dark corner on the maps.
export const missed = (c?: { recent?: boolean[] | null }): boolean => !!c?.recent?.some((r) => !r)

// The game Lastige sommen: LASTIG_COUNT sums of the chosen tables.
//
// A sum is tricky when it is not yet fast and sure, that is not green on
// the parent's time map: mostly wrong lately (level lastig), a mistake
// among its latest answers, its recent time (median of the latest right
// answers) above FAST_MS, or never answered right. The game asks the
// tricky sums worst first, each once. When there are fewer than
// LASTIG_COUNT, a sum that stands out (level lastig, or red on the time
// map: above BAD_MS) comes back, at most MAX_COPIES times in all, and the
// rest is filled with the slowest of the other sums. The same sum never
// comes twice in a row: copies are spread over the round (spread).
export const LASTIG_COUNT = 10
const MAX_COPIES = 3
const GAP = 3 // a copy comes back after at least GAP - 1 other sums

type Need = { s: Sum; group: number; ms: number; bad: boolean }

// needs: every sum of the chosen tables, most need first. Groups: 0 level
// lastig, 1 a recent mistake, 2 slow, 3 never right (or never asked),
// 4 fast and sure; within a group the slowest first.
function needs(tables: number[], cells: Cell[]): Need[] {
  const by = new Map(cells.map((c) => [c.item, c]))
  const out: Need[] = []
  for (const t of tables) {
    for (let a = 1; a <= 10; a++) {
      const s = sum(a, t)
      const c = by.get(s.item)
      const ms = c?.recent_ms ?? 0
      const group = c?.level === 'lastig' ? 0
        : missed(c) ? 1
        : shadeOf(ms) > 1 ? 2
        : ms === 0 ? 3
        : 4
      out.push({ s, group, ms, bad: c?.level === 'lastig' || shadeOf(ms) === 4 })
    }
  }
  return out.sort((x, y) => x.group - y.group || y.ms - x.ms || x.s.t - y.s.t || x.s.a - y.s.a)
}

// trickySums: the tricky sums of the chosen tables, most need first. The
// game and the list on the tafelkaart use the same ones.
export function trickySums(tables: number[], cells: Cell[]): Sum[] {
  return needs(tables, cells).filter((n) => n.group < 4).map((n) => n.s)
}

// lastigRound: the sums of one round of Lastige sommen. A chosen table has
// ten sums, so there are always enough.
export function lastigRound(tables: number[], cells: Cell[], random: () => number = Math.random): Sum[] {
  const all = needs(tables, cells)
  const tricky = all.filter((n) => n.group < 4)
  const bag = tricky.slice(0, LASTIG_COUNT).map((n) => ({ s: n.s, n: 1, bad: n.bad }))
  let free = LASTIG_COUNT - bag.length
  // Copies of the sums that stand out, worst first, one round at a time.
  for (let round = 1; round < MAX_COPIES && free > 0; round++) {
    for (const b of bag) {
      if (b.bad && free > 0) {
        b.n++
        free--
      }
    }
  }
  for (const n of all.filter((x) => x.group === 4).slice(0, free)) bag.push({ s: n.s, n: 1, bad: false })
  return spread(bag, random)
}

// spread puts the sums in a random order in which a copy comes back only
// after GAP - 1 other sums (if that cannot be, after at least one). A sum
// with copies left is taken as soon as it would otherwise not fit.
function spread(bag: { s: Sum; n: number }[], random: () => number): Sum[] {
  const out: Sum[] = []
  const total = bag.reduce((k, b) => k + b.n, 0)
  for (let i = 0; i < total; i++) {
    const left = total - i
    const last = out.slice(-(GAP - 1)).map((s) => s.item)
    const open = bag.filter((b) => b.n > 0)
    let ok = open.filter((b) => !last.includes(b.s.item))
    if (ok.length === 0) ok = open.filter((b) => b.s.item !== out[out.length - 1]?.item)
    if (ok.length === 0) ok = open
    // The copies still to place need room: (n - 1) * GAP + 1 places each,
    // counted together, so two sums with copies do not run out of room.
    const room = open.reduce((k, b) => k + (b.n > 1 ? (b.n - 1) * GAP + 1 : 0), 0)
    const urgent = ok.filter((b) => b.n > 1)
    const pool = urgent.length > 0 && room >= left - 1 ? urgent : ok
    const pick = draw(pool, (b) => b.n, random)
    pick.n--
    out.push(pick.s)
  }
  return out
}

const PRAISE = ['Super!', 'Knap!', 'Toppie!', 'Wauw!', 'Goed zo!', 'Fantastisch!', 'Yes!', 'Geweldig!', 'Magisch!', 'Prachtig!']
export const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)]

const COMFORT = ['Bijna!', 'Oeps!', 'Net niet!', 'Volgende keer beter!']
export const comfort = () => COMFORT[Math.floor(Math.random() * COMFORT.length)]
