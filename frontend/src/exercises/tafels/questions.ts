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

// trickyList: the tricky sums (worst first) of the chosen tables only. A
// tricky sum of a table that is not chosen never comes up: with none in the
// chosen tables the list is empty and the game Lastige sommen is closed.
export function trickyList(tables: number[], tricky: Cell[]): Sum[] {
  return tricky.map((c) => parseItem(c.item)).filter((s) => tables.includes(s.t))
}

const PRAISE = ['Super!', 'Knap!', 'Toppie!', 'Wauw!', 'Goed zo!', 'Fantastisch!', 'Yes!', 'Geweldig!', 'Magisch!', 'Prachtig!']
export const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)]

const COMFORT = ['Bijna!', 'Oeps!', 'Net niet!', 'Volgende keer beter!']
export const comfort = () => COMFORT[Math.floor(Math.random() * COMFORT.length)]
