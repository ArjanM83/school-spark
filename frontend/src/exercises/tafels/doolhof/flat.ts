// The Doolhof from straight above, as a plain drawing (SVG): only for a
// browser that cannot do WebGL, so a maze can always be played.
import type { UnicornDef } from '../../../lib/api'
import { DIRS, edgeAt, neighbour, type Gate, type Walk } from './maze'
import type { View } from './view'
import type { MazeWorld } from './worlds'

type Options = { walk: Walk; world: MazeWorld; color: number; avatar: UnicornDef; onTap: (cell: number) => void }

export class FlatView implements View {
  private o: Options
  private svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private list: Gate[] = []
  private chosen: Gate | null = null

  constructor(host: HTMLElement, o: Options) {
    this.o = o
    const { w, h } = o.walk.maze
    this.svg.setAttribute('viewBox', `-0.7 -1.3 ${w + 0.4} ${h + 1}`)
    this.svg.setAttribute('class', 'dh-canvas')
    this.svg.style.background = o.world.ground
    this.svg.addEventListener('click', this.tap)
    host.append(this.svg)
    this.draw()
  }

  private y = (c: number) => this.o.walk.maze.h - 1 - Math.floor(c / this.o.walk.maze.w)
  private x = (c: number) => c % this.o.walk.maze.w

  private tap = (e: MouseEvent) => {
    const m = this.svg.getScreenCTM()
    if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    const { w, h, exit } = this.o.walk.maze
    const x = Math.round(p.x)
    const y = h - 1 - Math.round(p.y)
    if (y === h && x === exit % w) this.o.onTap(-1)
    else this.o.onTap(x < 0 || x >= w || y < 0 || y >= h ? -2 : y * w + x)
  }

  private draw() {
    const { walk, world, avatar } = this.o
    const m = walk.maze
    const out: string[] = []
    const dot = (c: number, r: number, fill: string, extra = '') => out.push(`<circle cx="${this.x(c)}" cy="${this.y(c)}" r="${r}" fill="${fill}" ${extra}/>`)
    for (let c = 0; c < m.w * m.h; c++) {
      out.push(`<rect x="${this.x(c) - 0.42}" y="${this.y(c) - 0.42}" width=".84" height=".84" rx=".15" fill="${walk.visited.has(c) ? '#ffe45c' : world.tiles[0]}"/>`)
      for (const d of DIRS) {
        const e = neighbour(m, c, d) === null ? -1 : edgeAt(m, c, d)
        if ((e >= 0 && m.open[e] && !walk.shut.has(e)) || (d === 'n' && c === m.exit)) continue
        const [x, y] = [this.x(c), this.y(c)]
        const at = { n: [x - 0.5, y - 0.5, x + 0.5, y - 0.5], s: [x - 0.5, y + 0.5, x + 0.5, y + 0.5], e: [x + 0.5, y - 0.5, x + 0.5, y + 0.5], w: [x - 0.5, y - 0.5, x - 0.5, y + 0.5] }[d]
        out.push(`<path d="M${at[0]} ${at[1]}L${at[2]} ${at[3]}" stroke="${e >= 0 && walk.shut.has(e) ? '#ff4f9a' : world.wall}" stroke-width=".16" stroke-linecap="round"/>`)
      }
    }
    m.pals.forEach((c) => !walk.found.includes(c) && dot(c, 0.26, world.palColors[this.o.color][0], 'stroke="#fff" stroke-width=".06"'))
    m.gems.forEach((c) => !walk.gems.has(c) && dot(c, 0.12, world.gate))
    out.push(`<path d="M${this.x(m.exit) - 0.4} ${this.y(m.exit) - 0.55}v-.6h.2v.15h.2v-.15h.2v.15h.2v-.15h.2v.6z" fill="${walk.allFound ? '#ffd45c' : world.castle[1]}"/>`)
    for (const g of this.list) {
      const s = { n: [0, -0.5], s: [0, 0.5], e: [0.5, 0], w: [-0.5, 0] }[g.dir]
      const on = this.chosen?.edge === g.edge
      out.push(`<circle cx="${this.x(g.from) + s[0]}" cy="${this.y(g.from) + s[1]}" r="${on ? 0.17 : 0.11}" fill="${world.gate}" stroke="#fff" stroke-width=".05"/>`)
    }
    dot(walk.at, 0.24, avatar.mane[0], 'stroke="#fff" stroke-width=".07"')
    dot(walk.at, 0.1, avatar.horn)
    this.svg.innerHTML = out.join('')
  }

  show(list: Gate[], chosen: Gate | null) {
    this.list = list
    this.chosen = chosen
    this.draw()
  }
  fly() {}
  land() {}
  walk() { this.draw() }
  open() { this.draw() }
  grow() { this.draw() }
  bloom() { this.draw() }
  unlock() { this.draw() }
  sparkle() {}
  finish() { this.draw() }
  dispose() { this.svg.remove() }
}
