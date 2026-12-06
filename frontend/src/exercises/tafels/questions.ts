// Picking the next times sum. Sums that are still tricky, or never asked,
// come up more often; the last few sums are not repeated right away.
import type { Cell } from '../../lib/api'

export type Sum = { a: number; t: number; item: string }

export const sum = (a: number, t: number): Sum => ({ a, t, item: `${a}x${t}` })

export function parseItem(item: string): Sum {
  const [a, t] = item.split('x').map(Number)
  return sum(a, t)
}

const WEIGHT: Record<string, number> = { lastig: 4, oefenen: 2.5, nieuw: 2, goed: 1, super: 0.5 }

export function makePicker(tables: number[], cells: Cell[]) {
  const level = new Map(cells.map((c) => [c.item, c.level]))
  const pool: { s: Sum; w: number }[] = []
  for (const t of tables) {
    for (let a = 1; a <= 10; a++) {
      const s = sum(a, t)
      pool.push({ s, w: WEIGHT[level.get(s.item) ?? 'nieuw'] })
    }
  }
  const recent: string[] = []
  return function next(): Sum {
    const block = Math.min(4, Math.max(0, pool.length - 1))
    const choices = pool.filter((p) => !recent.slice(-block).includes(p.s.item))
    const total = choices.reduce((n, p) => n + p.w, 0)
    let r = Math.random() * total
    let pick = choices[choices.length - 1].s
    for (const p of choices) {
      r -= p.w
      if (r <= 0) {
        pick = p.s
        break
      }
    }
    recent.push(pick.item)
    return pick
  }
}

// trickyList: the tricky sums (worst first) within the chosen tables; when
// there are none there, the tricky sums of every table.
export function trickyList(tables: number[], tricky: Cell[]): Sum[] {
  const all = tricky.map((c) => parseItem(c.item))
  const inside = all.filter((s) => tables.includes(s.t))
  return inside.length > 0 ? inside : all
}

const PRAISE = ['Super!', 'Knap!', 'Toppie!', 'Wauw!', 'Goed zo!', 'Fantastisch!', 'Yes!', 'Geweldig!', 'Magisch!', 'Prachtig!']
export const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)]

const COMFORT = ['Bijna!', 'Oeps!', 'Net niet!', 'Volgende keer beter!']
export const comfort = () => COMFORT[Math.floor(Math.random() * COMFORT.length)]
