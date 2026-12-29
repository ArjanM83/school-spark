// The maze of the game Doolhof: making one, and the walk through it. No
// drawing and no sums here, so it can be tested on its own.
//
// A maze is a grid of cells, w wide and h deep; cell 0 is in the left front
// corner, y counts away from the player. Between two cells there is a hedge
// or a passage. The first time through a passage costs a sum (a gate);
// after that the passage stays open for good. Three animals (pals) are lost
// in the maze. When all are found the castle opens, which is the last gate,
// at the back of the cell exit.
//
// The length of a maze is the least number of sums that finds every pal and
// opens the castle: going back over open passages is free, so that is the
// size of the smallest tree that joins the start, the pals and the exit
// (steiner). Mazes are made until one has the length asked for.

export type Dir = 'n' | 'e' | 's' | 'w'
export const DIRS: Dir[] = ['n', 'e', 's', 'w']

export type Maze = {
  w: number
  h: number
  start: number
  exit: number // the cell in front of the castle
  pals: number[]
  gems: number[] // a gem lies in every dead end without a pal
  open: boolean[] // per edge: a passage (true) or a hedge
  length: number // the least number of sums
}

// An edge has a number: 2 * cell for the side to the east (x + 1), 2 * cell
// + 1 for the side to the back (y + 1). The castle gate is the back side of
// the exit cell, which lies in the last row.
export const step = (w: number, d: Dir) => (d === 'n' ? w : d === 's' ? -w : d === 'e' ? 1 : -1)

export function neighbour(m: { w: number; h: number }, c: number, d: Dir): number | null {
  const x = c % m.w
  const y = Math.floor(c / m.w)
  if ((d === 'e' && x === m.w - 1) || (d === 'w' && x === 0) || (d === 'n' && y === m.h - 1) || (d === 's' && y === 0)) return null
  return c + step(m.w, d)
}

export function edgeAt(m: { w: number }, c: number, d: Dir): number {
  switch (d) {
    case 'e': return 2 * c
    case 'n': return 2 * c + 1
    case 'w': return 2 * (c - 1)
    case 's': return 2 * (c - m.w) + 1
  }
}

export const castleEdge = (m: Maze) => 2 * m.exit + 1

type Cost = (edge: number) => number // 0 free, 1 a sum, Infinity closed

// steiner: the least number of sums that joins the terminals (Dreyfus and
// Wagner). There are at most five terminals and a few dozen cells.
export function steiner(m: { w: number; h: number }, terminals: number[], cost: Cost): number {
  const n = m.w * m.h
  const k = terminals.length
  if (k < 2) return 0
  const dp: number[][] = Array.from({ length: 1 << k }, () => new Array<number>(n).fill(Infinity))
  terminals.forEach((t, i) => (dp[1 << i][t] = 0))
  for (let set = 1; set < 1 << k; set++) {
    const d = dp[set]
    for (let sub = (set - 1) & set; sub > 0; sub = (sub - 1) & set) {
      for (let v = 0; v < n; v++) d[v] = Math.min(d[v], dp[sub][v] + dp[set ^ sub][v])
    }
    // Spread over the maze: costs are small whole numbers, so repeat until
    // nothing changes.
    for (let again = true; again;) {
      again = false
      for (let v = 0; v < n; v++) {
        if (d[v] === Infinity) continue
        for (const dir of DIRS) {
          const u = neighbour(m, v, dir)
          if (u === null) continue
          const c = d[v] + cost(edgeAt(m, v, dir))
          if (c < d[u]) {
            d[u] = c
            again = true
          }
        }
      }
    }
  }
  return dp[(1 << k) - 1][terminals[0]]
}

// distances from a cell, in passages.
function distances(m: { w: number; h: number; open: boolean[] }, from: number): number[] {
  const d = new Array<number>(m.w * m.h).fill(Infinity)
  d[from] = 0
  const queue = [from]
  for (const c of queue) {
    for (const dir of DIRS) {
      const u = neighbour(m, c, dir)
      if (u !== null && m.open[edgeAt(m, c, dir)] && d[u] === Infinity) {
        d[u] = d[c] + 1
        queue.push(u)
      }
    }
  }
  return d
}

export type Size = { w: number; h: number; length: number; loops: number }

// The size of the maze of a level: the first one is small, then they grow a
// little. The length is about the 15 sums of the Regenboogreis; a wrong turn
// and a mistake add a few.
export function sizeOf(level: number): Size {
  if (level <= 1) return { w: 4, h: 5, length: 12, loops: 2 }
  if (level <= 4) return { w: 5, h: 5, length: 14, loops: 4 }
  if (level <= 8) return { w: 5, h: 6, length: 15, loops: 4 }
  return { w: 5, h: 7, length: 16, loops: 5 }
}

// Random numbers that are the same for the same seed: a maze that was not
// finished comes back as it was.
export function seeded(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pick = <T>(list: T[], random: () => number): T => list[Math.floor(random() * list.length)]

const WINDING = 0.8

// One random maze: a tree over all cells (mostly it goes on from the
// newest cell, which gives winding paths, sometimes from any cell, which
// gives forks), then a few hedges out for a second way round.
function carve(size: Size, random: () => number): Maze | null {
  const { w, h } = size
  const n = w * h
  const open = new Array<boolean>(2 * n).fill(false)
  const start = Math.floor(w / 2)
  const seen = new Set([start])
  const active = [start]
  while (active.length > 0) {
    const i = random() < WINDING ? active.length - 1 : Math.floor(random() * active.length)
    const c = active[i]
    const dirs = DIRS.filter((d) => {
      const u = neighbour(size, c, d)
      return u !== null && !seen.has(u)
    })
    if (dirs.length === 0) {
      active.splice(i, 1)
      continue
    }
    const d = pick(dirs, random)
    const u = c + step(w, d)
    open[edgeAt(size, c, d)] = true
    seen.add(u)
    active.push(u)
  }
  const hedges: number[] = []
  for (let c = 0; c < n; c++) {
    if (c % w < w - 1 && !open[2 * c]) hedges.push(2 * c)
    if (c + w < n && !open[2 * c + 1]) hedges.push(2 * c + 1)
  }
  for (let i = 0; i < size.loops && hedges.length > 0; i++) {
    open[hedges.splice(Math.floor(random() * hedges.length), 1)[0]] = true
  }
  const exit = n - w + Math.floor(random() * w)
  const m = { w, h, start, exit, pals: [] as number[], gems: [] as number[], open, length: 0 }
  // A maze starts with a sum, not with a choice.
  const ways = (c: number) => DIRS.filter((d) => neighbour(m, c, d) !== null && open[edgeAt(m, c, d)]).length
  if (ways(start) > 1) return null
  // The pals: away from the start, the castle and each other, in a dead end
  // when there is one.
  for (let i = 0; i < 3; i++) {
    const far = [start, exit, ...m.pals].map((c) => distances(m, c))
    const free = Array.from({ length: n }, (_, c) => c).filter((c) => far.every((d) => d[c] >= 2))
    if (free.length === 0) return null
    const ends = free.filter((c) => ways(c) === 1)
    m.pals.push(pick(ends.length > 0 && random() < 0.75 ? ends : free, random))
  }
  m.gems = Array.from({ length: n }, (_, c) => c).filter((c) => ways(c) === 1 && c !== start && c !== exit && !m.pals.includes(c))
  m.length = steiner(m, [start, ...m.pals, exit], (e) => (open[e] ? 1 : Infinity)) + 1
  return m
}

export function makeMaze(level: number, random: () => number = Math.random): Maze {
  const size = sizeOf(level)
  let best: Maze | null = null
  for (let i = 0; i < 4000; i++) {
    const m = carve(size, random)
    if (!m) continue
    if (m.length === size.length) return m
    if (!best || Math.abs(m.length - size.length) < Math.abs(best.length - size.length)) best = m
  }
  return best!
}

export type Gate = { edge: number; from: number; to: number | null; dir: Dir } // to null: the castle

// Walk: where the player is in the maze and what is still closed.
export class Walk {
  readonly maze: Maze
  at: number
  done = new Set<number>() // edges that are open for good
  shut = new Set<number>() // passages that grew shut after a mistake
  visited = new Set<number>()
  found: number[] = [] // cells of the pals found, in order
  gems = new Set<number>() // cells of the gems found
  finished = false

  constructor(maze: Maze) {
    this.maze = maze
    this.at = maze.start
    this.visited.add(maze.start)
  }

  get allFound() {
    return this.found.length === this.maze.pals.length
  }

  // The gates of a cell that still cost a sum.
  gates(cell: number): Gate[] {
    const m = this.maze
    const out: Gate[] = []
    for (const dir of DIRS) {
      const to = neighbour(m, cell, dir)
      if (to === null) continue
      const edge = edgeAt(m, cell, dir)
      if (m.open[edge] && !this.done.has(edge) && !this.shut.has(edge)) out.push({ edge, from: cell, to, dir })
    }
    if (cell === m.exit && this.allFound) out.push({ edge: castleEdge(m), from: cell, to: null, dir: 'n' })
    return out
  }

  // Every gate next to a cell the player has been.
  frontier(): Gate[] {
    return [...this.visited].flatMap((c) => this.gates(c))
  }

  // The way over open passages from where the player is, without the cell
  // it starts in. Null when there is none.
  way(to: number): number[] | null {
    const m = this.maze
    const prev = new Map<number, number>([[this.at, -1]])
    const queue = [this.at]
    for (const c of queue) {
      if (c === to) {
        const path: number[] = []
        for (let v = to; v !== this.at; v = prev.get(v)!) path.unshift(v)
        return path
      }
      for (const dir of DIRS) {
        const u = neighbour(m, c, dir)
        if (u !== null && !prev.has(u) && this.done.has(edgeAt(m, c, dir))) {
          prev.set(u, c)
          queue.push(u)
        }
      }
    }
    return null
  }

  walkTo(cell: number): number[] {
    const path = this.way(cell) ?? []
    if (path.length > 0) this.at = cell
    return path
  }

  // The nearest cell with a gate that leads somewhere: opening it brings the
  // end one sum closer. The unicorn runs back to it from a dead end.
  nearest(): number | null {
    let best: { c: number; n: number } | null = null
    for (const g of this.frontier()) {
      const n = (this.way(g.from)?.length ?? Infinity) + (this.useful(g) ? 0 : 1000)
      if (!best || n < best.n) best = { c: g.from, n }
    }
    return best && best.n < Infinity ? best.c : null
  }

  // Does this gate bring the end closer? If not it is a wrong turn, or a way
  // that is no longer needed.
  useful(g: Gate): boolean {
    return g.to === null || this.left(-1, g.edge) < this.left()
  }

  // A right answer: the gate opens and the player goes through. Returns the
  // pal (its place in maze.pals) or the gem that was found there, if any.
  pass(g: Gate): Found {
    this.done.add(g.edge)
    if (g.to === null) {
      this.finished = true
      return {}
    }
    this.at = g.to
    this.visited.add(g.to)
    const pal = this.maze.pals.indexOf(g.to)
    if (pal >= 0 && !this.found.includes(g.to)) {
      this.found.push(g.to)
      return { pal }
    }
    if (this.maze.gems.includes(g.to) && !this.gems.has(g.to)) {
      this.gems.add(g.to)
      return { gem: g.to }
    }
    return {}
  }

  // The least number of sums still to go, with one passage left out or one
  // already open.
  left(without = -1, opened = -1): number {
    if (this.finished) return 0
    const m = this.maze
    const todo = m.pals.filter((c) => !this.found.includes(c))
    const cost = (e: number) => (this.done.has(e) || e === opened ? 0 : m.open[e] && !this.shut.has(e) && e !== without ? 1 : Infinity)
    return steiner(m, [this.at, ...todo, m.exit], cost) + 1
  }

  // A wrong answer: the passage grows shut, but only when that is a real
  // detour: the shortest way that is left gets longer, by at most DETOUR
  // sums. Otherwise it stays (false) and the gate asks another sum. So a
  // mistake never closes a wrong turn for the player, and nothing that is
  // needed ever gets out of reach.
  close(g: Gate): boolean {
    if (g.to === null || this.shut.size >= MAX_SHUT) return false
    const extra = this.left(g.edge) - this.left()
    if (!(extra >= 1 && extra <= DETOUR)) return false
    this.shut.add(g.edge)
    return true
  }

  // The sum that was wrong is right now: its passage blooms and opens. With
  // the player been on both sides it is a free short cut, otherwise a gate.
  bloom(edge: number): boolean {
    if (!this.shut.delete(edge)) return false
    const other = (edge >> 1) + (edge % 2 ? this.maze.w : 1)
    if (this.visited.has(edge >> 1) && this.visited.has(other)) this.done.add(edge)
    return true
  }
}

export type Found = { pal?: number; gem?: number }
export const DETOUR = 3
const MAX_SHUT = 2 // at the same time
