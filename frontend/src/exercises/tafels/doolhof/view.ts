// The Doolhof in 3D: draws a maze in a world, the unicorn, the animals and
// the castle, seen from above at an angle and always the same way round, so
// left stays left. It knows nothing of sums: the page (Doolhof.tsx) tells
// it what happens, and never waits for it. The unicorn runs behind what the
// player has answered (a queue of cells), and runs faster when it falls
// behind. A view can be made from any moment of a walk, so when the browser
// takes the drawing away (a phone does, after a switch to another app) the
// page just makes a new one.
//
// Written for a phone (iPhone XS): one canvas, few draw calls (walls, tiles
// and decoration are instanced), a small shadow map, and a pixel ratio that
// goes down when the frames come too slowly (govern).
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide,
  Float32BufferAttribute, Fog, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  Object3D, OctahedronGeometry, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Raycaster, Scene, Shape, ShapeGeometry, SphereGeometry,
  SRGBColorSpace, Vector2, Vector3, WebGLRenderer, Plane,
} from 'three'
import type { UnicornDef } from '../../../lib/api'
import { castleEdge, edgeAt, neighbour, type Dir, type Found, type Gate, type Maze, type Walk } from './maze'
import { freeModels, paint, pal, unicorn, type Figure } from './models'
import { MAZE_WORLDS, type MazeWorld } from './worlds'

const RAINBOW = ['#ff6f8c', '#ffb04d', '#ffe45c', '#6fe39a', '#62beff', '#b58cff']
const WALL_H = 0.44
const WALL_T = 0.24
const RUN = 3.6 // cells per second
const PITCH = 0.97 // the camera, from the ground, in radians
const LEAN = -0.36 // figures lean back a little, so the camera sees their faces
const GAP = 0.46 // between the animals that follow
const TURN: Record<Dir, number> = { n: Math.PI, e: Math.PI / 2, s: 0, w: -Math.PI / 2 }

type Point = { x: number; z: number }
type Stop = Point & { then?: () => void }
type Bit = { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; size: number }
type GateMesh = { gate: Gate; group: Group; veil: Mesh<BufferGeometry, MeshBasicMaterial>; arrow: Mesh; born: number; gone: number }
type Tween = { at: number; time: number; run: (k: number) => void; end?: () => void }

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
const bounce = (k: number) => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2)

export type ViewOptions = {
  walk: Walk
  world: MazeWorld
  avatar: UnicornDef
  color: number // which colours the animals have
  reduced: boolean // the device asks for less motion
  onTap: (cell: number) => void // a cell; -1 the castle, -2 somewhere else
  onLost: () => void // the drawing is gone: make a new view
}

// What the page can tell a view. FlatView (flat.ts) draws the same maze
// without WebGL.
export interface View {
  fly(ms: number): void
  land(): void
  show(list: Gate[], chosen: Gate | null, ask: Gate[]): void
  walk(path: number[]): void
  open(g: Gate, found: Found): void
  grow(g: Gate, shut: boolean): void
  bloom(edge: number): void
  unlock(): void
  sparkle(on: boolean): void
  finish(): void
  dispose(): void
}

// Stage is the canvas and its renderer. It outlives a maze: the next maze is
// drawn on the same one, because a phone allows only a few of them and
// starting one takes time. Throws when the browser cannot do WebGL.
export class Stage {
  readonly canvas: HTMLCanvasElement
  readonly renderer: WebGLRenderer
  ratio = Math.min(2, window.devicePixelRatio || 1)
  lost = false

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.className = 'dh-canvas'
    this.renderer = new WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.autoUpdate = false
    this.canvas.addEventListener('webglcontextlost', () => (this.lost = true))
  }

  dispose() {
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.canvas.remove()
  }
}

export class MazeView implements View {
  private o: ViewOptions & { canvas: HTMLCanvasElement; maze: Maze }
  private stage: Stage
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(38, 1, 0.1, 60)
  private hero: Figure
  private pals: { fig: Figure; bubble: Mesh; free: boolean; x: number; z: number; back: number }[] = []
  private gates = new Map<number, GateMesh>()
  private tiles!: InstancedMesh
  private links!: InstancedMesh
  private linkOf = new Map<number, number>()
  private bits!: InstancedMesh
  private flying: Bit[] = []
  private specks!: Points
  private doors: Group[] = []
  private beam!: Mesh<BufferGeometry, MeshBasicMaterial>
  private lock!: Group
  private queue: Stop[] = []
  private pos: Point
  private end: Point // where the unicorn will be when the queue is empty
  private trail: Point[] = []
  private look = 0 // the way the unicorn faces, and wants to face
  private want = Math.PI
  private speed = 0
  private lean: Point = { x: 0, z: 0 } // a step towards the chosen gate
  private tweens: Tween[] = []
  private time = 0
  private last = 0
  private raf = 0
  private focus = new Vector3()
  private intro = 0 // 1 high above the maze, 0 with the player
  private far = 9
  private slow = 0
  private frames = 0
  private still = 0 // seconds without movement
  private skip = false
  private hedges = new Map<number, Group>()
  private gemAt = new Map<number, Mesh>()
  private steps = 0
  private shine = false
  private floated = 0
  private stopped = false
  private watch: ResizeObserver
  private dummy = new Object3D()
  private down: { x: number; y: number } | null = null

  constructor(stage: Stage, o: ViewOptions) {
    const { walk, world } = o
    const maze = walk.maze
    const canvas = stage.canvas
    this.o = { ...o, canvas, maze }
    this.stage = stage
    this.renderer = stage.renderer
    this.pos = this.cell(walk.at)
    this.end = this.pos
    this.scene.background = sky(world.sky)
    this.scene.fog = new Fog(world.sky[1], 14, 30)
    this.light()
    this.ground()
    this.walls()
    this.castle()
    this.hero = unicorn(o.avatar)
    this.hero.group.scale.setScalar(1.25)
    this.hero.group.rotation.x = LEAN
    this.scene.add(this.hero.group)
    this.look = this.want
    maze.pals.forEach((c) => this.addPal(c))
    maze.gems.forEach((c) => !walk.gems.has(c) && this.addGem(c))
    this.particles()
    // The walk so far (nothing yet, unless this view replaces a lost one).
    for (const c of walk.visited) this.rainbow(this.tiles, c, this.steps++)
    for (const e of walk.done) this.rainbow(this.links, this.linkOf.get(e)!, e)
    for (const e of walk.shut) this.hedge(e, false)
    walk.found.forEach((c) => {
      const p = this.pals[maze.pals.indexOf(c)]
      this.release(p)
      p.x = this.pos.x
      p.z = this.pos.z
    })
    if (walk.allFound) this.openLock()

    canvas.addEventListener('webglcontextlost', this.onLost)
    canvas.addEventListener('webglcontextrestored', this.onBack)
    canvas.addEventListener('pointerdown', this.onDown)
    canvas.addEventListener('pointerup', this.onUp)
    document.addEventListener('visibilitychange', this.onShow)
    this.watch = new ResizeObserver(() => {
      this.resize()
      this.draw()
    })
    this.watch.observe(canvas)
    this.resize()
    this.focus.set(0, 0, this.focusZ())
    this.raf = requestAnimationFrame(this.frame)
  }

  // ---- what the page tells -------------------------------------------

  // From high above the maze down to the unicorn.
  fly(ms: number) {
    if (this.o.reduced) return
    this.intro = 1
    this.flight = { at: this.time, time: ms / 1000, run: (k) => (this.intro = 1 - ease(Math.max(0, (k - 0.35) / 0.65))) }
    this.tweens.push(this.flight)
  }
  private flight: Tween | null = null

  // A tap ends the flight early.
  land() {
    if (!this.flight || this.intro === 0) return
    this.tweens = this.tweens.filter((t) => t !== this.flight)
    const from = this.intro
    this.flight = null
    this.tween(250, (k) => (this.intro = from * (1 - ease(k))))
  }

  // A row of right answers: the unicorn leaves a trail of glitter.
  sparkle(on: boolean) {
    this.shine = on
  }

  // The gates that can be opened now. ask: the player has to choose, so
  // they get an arrow; otherwise the one that is chosen has it.
  show(list: Gate[], chosen: Gate | null, ask: Gate[]) {
    const keep = new Set(list.map((g) => g.edge))
    for (const [e, g] of this.gates) if (!keep.has(e) && !g.gone) this.dropGate(e)
    for (const one of list) {
      // A gate between two places the player has been is in the list from both
      // sides: take the side the player stands on.
      const mine = ask.find((a) => a.edge === one.edge) ?? (chosen?.edge === one.edge ? chosen : null)
      const g = mine ?? one
      let m = this.gates.get(g.edge)
      if (!m || m.gone) {
        if (m) this.scene.remove(m.group)
        m = this.addGate(g)
      } else if (mine && m.gate.from !== mine.from) {
        m.gate = mine
        m.arrow.rotation.z = TURN[mine.dir] + Math.PI - m.group.rotation.y
      }
      m.arrow.visible = ask.some((a) => a.edge === g.edge) || chosen?.edge === g.edge
      m.arrow.userData.ask = ask.length > 0
      m.group.userData.chosen = chosen?.edge === g.edge
    }
    if (chosen) this.want = TURN[chosen.dir]
    this.face = ask.length > 0
    if (this.face && this.queue.length === 0) this.want = 0
    this.lean = chosen && this.queue.length === 0 ? this.toward(chosen, 0.13) : { x: 0, z: 0 }
    this.chosen = chosen
  }
  private chosen: Gate | null = null
  private face = false // look at the player: which way?

  // Walk over open passages.
  walk(path: number[]) {
    path.forEach((c) => this.push(this.cell(c)))
    this.hurry = Math.max(RUN, this.queue.length / 0.7) // at most 0.7 s, however far
  }
  private hurry = RUN

  // A right answer: the gate bursts and the unicorn goes through.
  open(g: Gate, found: Found) {
    this.dropGate(g.edge, true)
    this.uproot(g.edge)
    this.rainbow(this.links, this.linkOf.get(g.edge)!, this.steps)
    if (g.to === null) return
    const to = g.to
    const n = this.steps++
    this.push({
      ...this.cell(to),
      then: () => {
        this.rainbow(this.tiles, to, n)
        if (found.pal !== undefined) {
          const p = this.pals[found.pal]
          this.release(p)
          this.burst(p.x, 0.35, p.z, 24, 2.2)
        }
        if (found.gem !== undefined) this.takeGem(found.gem)
      },
    })
  }

  // A wrong answer: a hedge with a flower bud grows in the passage. When it
  // is shut the gate goes; otherwise the gate stays, with the hedge in it.
  grow(g: Gate, shut: boolean) {
    if (shut) this.dropGate(g.edge)
    this.hedge(g.edge, true)
  }

  // The sum that was wrong is right now: the hedge turns into flowers.
  bloom(edge: number) {
    this.uproot(edge)
  }

  // All animals are found: the lock falls off the castle.
  unlock() {
    this.push({ ...this.end, then: () => {
      this.openLock()
      this.burst(this.lock.position.x, 0.7, this.lock.position.z, 26, 2.4)
    } })
  }

  // The last gate is open: the doors swing, everybody goes in, and the
  // camera goes up to show the whole rainbow.
  finish() {
    const c = this.cell(this.o.maze.exit)
    this.push({ ...c, then: () => {
      this.tween(300, (k) => this.doors.forEach((d, i) => (d.rotation.y = (i ? -1 : 1) * 1.9 * ease(k))))
      for (const t of [100, 450, 850, 1250]) this.tween(t, () => {}, () => this.burst(c.x + (Math.random() - 0.5) * 2, 1.4, c.z - 0.6, 30, 3))
      if (!this.o.reduced) this.tween(1500, (k) => (this.intro = 0.8 * ease(Math.max(0, (k - 0.25) / 0.75))))
    } })
    this.push({ x: c.x, z: c.z - 1.6 })
  }

  dispose() {
    this.stopped = true
    cancelAnimationFrame(this.raf)
    this.watch.disconnect()
    const c = this.o.canvas
    c.removeEventListener('webglcontextlost', this.onLost)
    c.removeEventListener('webglcontextrestored', this.onBack)
    c.removeEventListener('pointerdown', this.onDown)
    c.removeEventListener('pointerup', this.onUp)
    window.clearTimeout(this.lostTimer)
    document.removeEventListener('visibilitychange', this.onShow)
    this.scene.traverse((x) => {
      const m = x as Mesh
      m.geometry?.dispose()
      for (const mat of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) {
        ;(mat as MeshBasicMaterial).map?.dispose()
        mat.dispose()
      }
      if (x instanceof InstancedMesh) x.dispose()
      if (x instanceof DirectionalLight) x.dispose()
    })
    ;(this.scene.background as CanvasTexture).dispose()
    freeModels()
  }

  // Compile everything before the first sum, so nothing hitches later.
  warm(): Promise<unknown> {
    return this.renderer.compileAsync(this.scene, this.camera).catch(() => {})
  }

  // Where a cell is on the canvas, in CSS pixels (used by the tests).
  spot(cell: number): { x: number; y: number } {
    const p = this.cell(cell)
    const v = new Vector3(p.x, 0, p.z).project(this.camera)
    const r = this.o.canvas.getBoundingClientRect()
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height }
  }

  // ---- building --------------------------------------------------------

  private cell(c: number): Point {
    const { w } = this.o.maze
    return { x: (c % w) - (w - 1) / 2, z: -Math.floor(c / w) }
  }

  private toward(g: Gate, d: number): Point {
    return { x: g.dir === 'e' ? d : g.dir === 'w' ? -d : 0, z: g.dir === 'n' ? -d : g.dir === 's' ? d : 0 }
  }

  private push(p: Stop) {
    this.queue.push(p)
    this.end = { x: p.x, z: p.z }
    this.lean = { x: 0, z: 0 }
  }

  private light() {
    const { light } = this.o.world
    const { w, h } = this.o.maze
    this.scene.add(new HemisphereLight(light.sky, light.ground, 2))
    const sun = new DirectionalLight(light.sun, light.power)
    sun.position.set(-3.5, 9, 3 - h / 2)
    sun.target.position.set(0, 0, -h / 2)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    const s = sun.shadow.camera
    s.left = -w / 2 - 2
    s.right = w / 2 + 2
    s.top = h / 2 + 2.5
    s.bottom = -h / 2 - 1.5
    s.near = 1
    s.far = 20
    sun.shadow.normalBias = 0.03
    this.scene.add(sun, sun.target)
  }

  private put(mesh: InstancedMesh, i: number, at: [number, number, number], size: [number, number, number], color?: string, turn?: [number, number, number]) {
    const d = this.dummy
    d.position.set(...at)
    d.scale.set(...size)
    d.rotation.set(...(turn ?? [0, 0, 0]))
    d.updateMatrix()
    mesh.setMatrixAt(i, d.matrix)
    if (color) mesh.setColorAt(i, TINT.set(color))
  }

  private ground() {
    const { maze: m, world } = this.o
    const floor = new Mesh(new PlaneGeometry(60, 60), new MeshLambertMaterial({ color: world.ground }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.06
    floor.receiveShadow = true
    this.scene.add(floor)
    // The floor of the maze itself, under the tiles.
    const floor2 = new Mesh(new PlaneGeometry(m.w, m.h), new MeshLambertMaterial({ color: world.tiles[1] }))
    floor2.rotation.x = -Math.PI / 2
    floor2.position.set(0, -0.03, -(m.h - 1) / 2)
    floor2.receiveShadow = true
    this.scene.add(floor2)
    const n = m.w * m.h
    // Tiles: one per cell, and a narrower one in every passage. They turn
    // into the colours of the rainbow where the unicorn has been.
    this.tiles = new InstancedMesh(new BoxGeometry(0.84, 0.08, 0.84), new MeshLambertMaterial(), n)
    for (let c = 0; c < n; c++) {
      const p = this.cell(c)
      this.put(this.tiles, c, [p.x, -0.03, p.z], [1, 1, 1], world.tiles[((c % m.w) + Math.floor(c / m.w)) % 2])
    }
    const edges = m.open.map((o, e) => (o ? e : -1)).filter((e) => e >= 0)
    edges.push(castleEdge(m))
    this.links = new InstancedMesh(new BoxGeometry(0.62, 0.08, 0.2), new MeshLambertMaterial(), edges.length)
    edges.forEach((e, i) => {
      const p = this.cell(e >> 1)
      const north = e % 2 === 1
      this.linkOf.set(e, i)
      this.put(this.links, i, [p.x + (north ? 0 : 0.5), -0.035, p.z - (north ? 0.5 : 0)], [1, 1, 1], world.tiles[1], [0, north ? 0 : Math.PI / 2, 0])
    })
    this.tiles.receiveShadow = true
    this.links.receiveShadow = true
    this.scene.add(this.tiles, this.links)
  }

  private rainbow(mesh: InstancedMesh, i: number, n: number) {
    mesh.setColorAt(i, TINT.set(RAINBOW[n % RAINBOW.length]))
    mesh.instanceColor!.needsUpdate = true
  }

  private walls() {
    const { maze: m, world } = this.o
    const { w, h } = m
    const list: { x: number; z: number; flat: boolean }[] = []
    for (let c = 0; c < w * h; c++) {
      const p = this.cell(c)
      if (neighbour(m, c, 'e') === null || !m.open[edgeAt(m, c, 'e')]) list.push({ x: p.x + 0.5, z: p.z, flat: false })
      if ((neighbour(m, c, 'n') === null || !m.open[edgeAt(m, c, 'n')]) && c !== m.exit) list.push({ x: p.x, z: p.z - 0.5, flat: true })
      if (c % w === 0) list.push({ x: p.x - 0.5, z: p.z, flat: false })
      if (c < w) list.push({ x: p.x, z: p.z + 0.5, flat: true })
    }
    const base = new InstancedMesh(new BoxGeometry(1 + WALL_T, WALL_H, WALL_T), new MeshLambertMaterial({ color: world.wall }), list.length)
    const top = new InstancedMesh(new BoxGeometry(1 + WALL_T, 0.07, WALL_T + 0.05), new MeshLambertMaterial({ color: world.cap }), list.length)
    const PER = world.decor.shape === 'crystal' || world.decor.shape === 'star' || world.decor.shape === 'drop' || world.decor.shape === 'coral' ? 3 : 7
    const glow = world.decor.shape === 'crystal' || world.decor.shape === 'star' ? 0.35 : 0
    const deco = new InstancedMesh(DECOR[world.decor.shape](), glowing(glow), list.length * PER)
    const bits = new InstancedMesh(ICO, glowing(0.25), list.length)
    list.forEach((s, i) => {
      const turn: [number, number, number] = [0, s.flat ? 0 : Math.PI / 2, 0]
      // A little higher or lower each, so tops that cross do not flicker.
      const lift = (i % 5) * 0.004
      this.put(base, i, [s.x, WALL_H / 2 - 0.02, s.z], [1, 1, 1], undefined, turn)
      this.put(top, i, [s.x, WALL_H + lift, s.z], [1, 1, 1], undefined, turn)
      for (let j = 0; j < PER; j++) {
        const along = (j + 0.5) / PER - 0.5 + rnd(i, j) * 0.06
        const side = PER === 7 ? (j % 2 ? 1 : -1) * 0.05 : 0
        const [size, at] = decorAt(world.decor.shape, rnd(j, i))
        this.put(deco, i * PER + j, [s.x + (s.flat ? along : side), at, s.z + (s.flat ? side : along)], size,
          world.decor.colors[Math.floor(rnd(i * 7, j) * 0.999 * world.decor.colors.length)], [0, rnd(i, j * 3) * 6, (rnd(j, i * 5) - 0.5) * 0.5])
      }
      const a = (rnd(i, 99) - 0.5) * 0.8
      this.put(bits, i, [s.x + (s.flat ? a : 0.09), WALL_H + 0.1, s.z + (s.flat ? 0.09 : a)], rnd(i, 5) < 0.6 ? [0.05, 0.05, 0.05] : [0, 0, 0], world.bits[i % world.bits.length])
    })
    for (const x of [base, top, deco]) x.castShadow = true
    for (const x of [base, top, deco]) x.receiveShadow = true
    this.scene.add(base, top, deco, bits)
    this.props()
  }

  // Things around the maze: trees, lollies, planets.
  private props() {
    const { maze: m, world } = this.o
    const spots: Point[] = []
    for (let i = 0; i < 34; i++) {
      const side = i % 2 ? 1 : -1
      spots.push({ x: side * (m.w / 2 + 0.75 + rnd(i, 1) * 4.5), z: 2.2 - rnd(i, 2) * (m.h + 6) })
    }
    const stems = new InstancedMesh(new CylinderGeometry(0.06, 0.08, 1, 6), new MeshLambertMaterial(), spots.length)
    const tops = new InstancedMesh(PROP[world.props](), glowing(world.props === 'crystal' || world.props === 'planet' ? 0.3 : 0), spots.length)
    const [a, b] = world.propColors
    const kind = world.props
    spots.forEach((p, i) => {
      const s = 0.7 + rnd(i, 3) * 0.7
      const stem = kind === 'tree' || kind === 'lolly' || kind === 'pine'
      const high = kind === 'planet' ? 0.6 + rnd(i, 4) * 1.4 : stem ? 0.75 * s : kind === 'crystal' || kind === 'weed' ? 0.4 * s : 0.2 * s
      this.put(stems, i, [p.x, 0.3 * s, p.z], stem ? [s, 0.65 * s, s] : kind === 'pumpkin' ? [0.6 * s, 0.14 * s, 0.6 * s] : [0, 0, 0], b)
      if (kind === 'pumpkin') this.put(stems, i, [p.x, 0.46 * s, p.z], [0.6 * s, 0.14 * s, 0.6 * s], b)
      this.put(tops, i, [p.x, high, p.z], [s, s, s], kind === 'tree' || kind === 'pine' || kind === 'pumpkin' ? a : i % 3 ? a : b, [0, rnd(i, 6) * 6, kind === 'crystal' ? (rnd(i, 7) - 0.5) * 0.5 : 0])
    })
    stems.castShadow = true
    tops.castShadow = true
    this.scene.add(stems, tops)
  }

  private castle() {
    const { maze: m, world } = this.o
    const c = this.cell(m.exit)
    const [wall, roof] = world.castle
    const stone = paint(wall, 0.12)
    const red = paint(roof, 0.15)
    const gold = paint('#ffd45c', 0.45)
    const g = new Group()
    g.position.set(c.x, 0, c.z - 0.62)
    this.scene.add(g)
    const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number, mat = stone) => {
      const b = new Mesh(BOX, mat)
      b.position.set(x, y, z)
      b.scale.set(sx, sy, sz)
      b.castShadow = true
      g.add(b)
      return b
    }
    const tower = (x: number, z: number, high: number, r: number) => {
      const t = new Mesh(new CylinderGeometry(r, r * 1.08, high, 14), stone)
      t.position.set(x, high / 2, z)
      const top = new Mesh(new ConeGeometry(r * 1.4, r * 2.6, 14), red)
      top.position.set(x, high + r * 1.3, z)
      const ball = new Mesh(ICO, gold)
      ball.position.set(x, high + r * 2.7, z)
      ball.scale.setScalar(0.055)
      t.castShadow = top.castShadow = true
      const win = new Mesh(ICO, gold)
      win.position.set(x, high * 0.72, z + r)
      win.scale.set(0.055, 0.085, 0.03)
      g.add(t, top, ball, win)
    }
    // The gate house, open in the middle, with two big towers.
    box(-0.4, 0.4, -0.05, 0.2, 0.8, 0.26)
    box(0.4, 0.4, -0.05, 0.2, 0.8, 0.26)
    box(0, 0.86, -0.05, 1, 0.24, 0.26)
    for (let i = -2; i <= 2; i++) box(i * 0.21, 1.03, -0.05, 0.12, 0.12, 0.26)
    tower(-0.66, -0.12, 1.15, 0.24)
    tower(0.66, -0.12, 1.15, 0.24)
    tower(-0.42, -1.1, 1.7, 0.27)
    tower(0.42, -1.1, 1.7, 0.27)
    tower(0, -1.45, 2.2, 0.32)
    box(0, 0.5, -1.25, 1.5, 1, 0.3)
    // Two doors that swing open.
    for (const s of [-1, 1]) {
      const d = new Group()
      d.position.set(s * 0.3, 0, 0.02)
      const leaf = new Mesh(BOX, paint(roof))
      leaf.position.set(-s * 0.15, 0.37, 0)
      leaf.scale.set(0.3, 0.74, 0.06)
      const knob = new Mesh(ICO, gold)
      knob.position.set(-s * 0.24, 0.36, 0.05)
      knob.scale.setScalar(0.035)
      d.add(leaf, knob)
      g.add(d)
      this.doors.push(d)
    }
    if (this.doors[0].position.x > 0) this.doors.reverse()
    // The lock, as long as there are animals to find.
    this.lock = new Group()
    this.lock.position.set(c.x, 0.42, c.z - 0.5)
    const body = new Mesh(BOX, gold)
    body.scale.set(0.24, 0.2, 0.08)
    const ring = new Mesh(new SphereGeometry(0.09, 12, 8), gold)
    ring.scale.set(1, 1.2, 0.5)
    ring.position.y = 0.11
    const hole = new Mesh(ICO, paint('#5a3d10'))
    hole.position.z = 0.045
    hole.scale.set(0.03, 0.045, 0.02)
    this.lock.add(ring, body, hole)
    this.scene.add(this.lock)
    // A beam of light over the castle once it is open.
    this.beam = new Mesh(new CylinderGeometry(0.75, 0.55, 6, 20, 1, true), new MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.28, side: DoubleSide, depthWrite: false, fog: false }))
    this.beam.position.set(c.x, 3, c.z - 1)
    this.beam.visible = false
    this.scene.add(this.beam)
  }

  private addPal(c: number) {
    const p = this.cell(c)
    const fig = pal(this.o.world.pal, this.o.world.palColors[this.o.color])
    fig.group.scale.setScalar(1.25)
    fig.group.rotation.x = LEAN
    fig.group.position.set(p.x, 0.08, p.z)
    const bubble = new Mesh(new SphereGeometry(0.37, 20, 14), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.24, depthWrite: false }))
    bubble.position.set(p.x, 0.32, p.z)
    const shine = new Mesh(ICO, new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }))
    shine.position.set(-0.17, 0.2, 0.2)
    shine.scale.set(0.05, 0.035, 0.02)
    bubble.add(shine)
    this.scene.add(fig.group, bubble)
    this.pals.push({ fig, bubble, free: false, x: p.x, z: p.z, back: 0 })
  }

  private release(p: (typeof this.pals)[number]) {
    p.free = true
    p.back = this.pals.filter((x) => x.free).length * GAP + 0.08
    p.bubble.visible = false
  }

  private openLock() {
    this.lock.visible = false
    this.beam.visible = true
  }

  private addGem(c: number) {
    const p = this.cell(c)
    const g = new Mesh(GEM, paint(this.o.world.gate, 0.55))
    g.position.set(p.x, 0.3, p.z)
    g.scale.set(0.11, 0.15, 0.11)
    g.castShadow = true
    this.scene.add(g)
    this.gemAt.set(c, g)
  }

  private takeGem(c: number) {
    const g = this.gemAt.get(c)
    if (!g) return
    this.gemAt.delete(c)
    this.burst(g.position.x, 0.4, g.position.z, 18, 2)
    this.tween(500, (k) => {
      g.position.y = 0.3 + k * 1.2
      g.scale.set(0.11 * (1 - k), 0.15 * (1 - k), 0.11 * (1 - k))
    }, () => this.scene.remove(g))
  }

  private hedge(edge: number, rise: boolean) {
    if (this.hedges.has(edge)) return
    const north = edge % 2 === 1
    const c = this.cell(edge >> 1)
    const hedge = new Group()
    hedge.position.set(c.x + (north ? 0 : 0.5), 0, c.z - (north ? 0.5 : 0))
    if (!north) hedge.rotation.y = Math.PI / 2
    const greens = [paint('#4c7a3a'), paint('#39602f')]
    for (let i = 0; i < 7; i++) {
      const b = new Mesh(ICO, greens[i % 2])
      b.position.set((i / 6 - 0.5) * 0.7, 0.15 + (i % 2) * 0.13, (i % 2 ? 1 : -1) * 0.04)
      b.scale.setScalar(0.15)
      b.castShadow = true
      hedge.add(b)
    }
    const bud = new Mesh(ICO, paint('#ff4f9a', 0.45))
    bud.position.set(0, 0.5, 0)
    bud.scale.set(0.085, 0.13, 0.085)
    const leaf = new Mesh(ICO, paint('#7fcf5a', 0.2))
    leaf.position.set(0, 0.42, 0)
    leaf.scale.set(0.12, 0.05, 0.12)
    hedge.add(bud, leaf)
    this.scene.add(hedge)
    this.hedges.set(edge, hedge)
    if (rise) this.tween(450, (k) => hedge.scale.set(1, Math.max(0.01, bounce(k)), 1))
  }

  private uproot(edge: number) {
    const h = this.hedges.get(edge)
    if (!h) return
    this.hedges.delete(edge)
    this.scene.remove(h)
    // Two flower posts stay behind where the hedge was.
    const posts = new Group()
    posts.position.copy(h.position)
    posts.rotation.copy(h.rotation)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        const f = new Mesh(ICO, i === 5 ? paint('#ffe45c', 0.4) : paint(s < 0 ? '#ff7eb6' : '#ffffff', 0.3))
        f.position.set(s * 0.4 + (i === 5 ? 0 : Math.cos((a * 6) / 5) * 0.07), 0.5, i === 5 ? 0 : Math.sin((a * 6) / 5) * 0.07)
        f.scale.setScalar(i === 5 ? 0.045 : 0.05)
        posts.add(f)
      }
    }
    this.scene.add(posts)
    this.tween(400, (k) => posts.scale.setScalar(Math.max(0.01, bounce(k))))
    this.burst(h.position.x, 0.5, h.position.z, 26, 2)
  }

  private addGate(g: Gate): GateMesh {
    const c = this.cell(g.from)
    const half = this.toward(g, 0.5)
    const group = new Group()
    group.position.set(c.x + half.x, 0, c.z + half.z)
    if (g.dir === 'e' || g.dir === 'w') group.rotation.y = Math.PI / 2
    const color = this.o.world.gate
    const veil = new Mesh<BufferGeometry, MeshBasicMaterial>(new PlaneGeometry(0.72, 0.46), new MeshBasicMaterial({ color, transparent: true, opacity: 0.5, side: DoubleSide, depthWrite: false }))
    veil.position.y = 0.23
    for (const s of [-1, 1]) {
      const post = new Mesh(POST, paint('#ffffff', 0.35))
      post.position.set(s * 0.36, 0.26, 0)
      const orb = new Mesh(ICO, paint(color, 0.7))
      orb.position.set(s * 0.36, 0.56, 0)
      orb.scale.setScalar(0.075)
      group.add(post, orb)
    }
    // An arrow lying above the gate, pointing the way.
    const arrow = new Mesh(ARROW, new MeshBasicMaterial({ color: '#ffffff', side: DoubleSide }))
    const back = new Mesh(ARROW, new MeshBasicMaterial({ color, side: DoubleSide }))
    back.scale.set(1.3, 1.3, 1)
    back.position.set(0, -0.012, -0.01)
    arrow.add(back)
    arrow.rotation.set(-Math.PI / 2, 0, TURN[g.dir] + Math.PI - group.rotation.y, 'YXZ')
    arrow.position.y = 0.8
    group.add(veil, arrow)
    this.scene.add(group)
    const m: GateMesh = { gate: g, group, veil, arrow, born: this.time, gone: 0 }
    this.gates.set(g.edge, m)
    return m
  }

  private dropGate(edge: number, party = false) {
    const m = this.gates.get(edge)
    if (!m || m.gone) return
    m.gone = this.time + 0.001
    if (party) this.burst(m.group.position.x, 0.35, m.group.position.z, 16, 2)
  }

  private particles() {
    const N = 160
    this.bits = new InstancedMesh(STAR, new MeshBasicMaterial({ side: DoubleSide }), N)
    this.bits.frustumCulled = false
    for (let i = 0; i < N; i++) this.put(this.bits, i, [0, -5, 0], [0, 0, 0], RAINBOW[i % RAINBOW.length])
    this.flying = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, size: 0 }))
    this.scene.add(this.bits)
    const { w, h } = this.o.maze
    const at: number[] = []
    for (let i = 0; i < 70; i++) at.push((rnd(i, 11) - 0.5) * (w + 3), rnd(i, 12) * 3, 1.5 - rnd(i, 13) * (h + 4))
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(at, 3))
    this.specks = new Points(geo, new PointsMaterial({ color: this.o.world.specks, size: 0.09, map: dot(), transparent: true, opacity: 0.85, depthWrite: false }))
    this.specks.frustumCulled = false
    this.scene.add(this.specks)
  }

  private next = 0
  private burst(x: number, y: number, z: number, n: number, power: number) {
    const count = this.o.reduced ? Math.min(6, n) : n
    for (let i = 0; i < count; i++) {
      const b = this.flying[this.next++ % this.flying.length]
      const a = Math.random() * Math.PI * 2
      const v = power * (0.4 + Math.random() * 0.6)
      Object.assign(b, { x, y, z, vx: Math.cos(a) * v * 0.7, vz: Math.sin(a) * v * 0.7, vy: v * (0.8 + Math.random()), life: 0.9 + Math.random() * 0.4, size: 0.06 + Math.random() * 0.06 })
    }
  }

  // ---- every frame -------------------------------------------------------

  private tween(ms: number, run: (k: number) => void, end?: () => void) {
    this.tweens.push({ at: this.time, time: ms / 1000, run, end })
  }

  private frame = (now: number) => {
    if (this.stopped) return
    this.raf = requestAnimationFrame(this.frame)
    if (this.stage.lost || this.o.canvas.clientWidth === 0) return
    // Nothing much moves while the player thinks: half the frames will do.
    this.skip = !this.skip && this.still > 1
    if (this.skip) return
    const real = this.last ? (now - this.last) / 1000 : 0
    this.last = now
    const dt = Math.min(0.25, real)
    this.time += dt
    if (this.still === 0) this.govern(real)
    this.update(dt)
    const busy = this.queue.length > 0 || this.tweens.length > 0 || this.flying.some((b) => b.life > 0)
    this.still = busy ? 0 : this.still + dt
    this.draw()
  }

  private draw() {
    if (this.stage.lost || this.o.canvas.clientWidth === 0) return
    this.renderer.shadowMap.needsUpdate = true
    this.renderer.render(this.scene, this.camera)
  }

  // Too many slow frames while things move: fewer pixels first, then no
  // shadows. A steady 30 per second is fine: that is what an iPhone gives in
  // low power mode.
  private govern(dt: number) {
    if (dt <= 0 || dt > 0.25) return
    this.frames++
    if (dt > 0.04) this.slow++
    if (this.frames < 50) return
    if (this.slow > 25) {
      if (this.stage.ratio > 1.3) {
        this.stage.ratio = Math.max(1.25, this.stage.ratio - 0.4)
        this.resize()
      } else {
        this.scene.traverse((x) => {
          if (x instanceof DirectionalLight) x.castShadow = false
        })
      }
    }
    this.frames = 0
    this.slow = 0
  }

  private update(dt: number) {
    const t = this.time
    for (const w of [...this.tweens]) {
      const k = Math.min(1, (t - w.at) / w.time)
      w.run(k)
      if (k >= 1) {
        this.tweens.splice(this.tweens.indexOf(w), 1)
        w.end?.()
      }
    }

    // The unicorn runs along its queue; the more it is behind, the faster.
    if (this.queue.length === 0) this.hurry = RUN
    let walk = dt * Math.max(RUN, this.hurry, this.queue.length * 3.2)
    let moved = 0
    while (this.queue.length > 0 && walk > 0) {
      const to = this.queue[0]
      const dx = to.x - this.pos.x
      const dz = to.z - this.pos.z
      const d = Math.hypot(dx, dz)
      if (d > 0.01) this.want = Math.atan2(dx, dz)
      const s = Math.min(walk, d)
      if (d > 0) this.pos = { x: this.pos.x + (dx / d) * s, z: this.pos.z + (dz / d) * s }
      moved += s
      walk -= s
      if (s >= d - 1e-6) {
        this.queue.shift()
        to.then?.()
        if (this.queue.length === 0 && this.face) this.want = 0
        if (this.queue.length === 0 && this.chosen) {
          this.want = TURN[this.chosen.dir]
          this.lean = this.toward(this.chosen, 0.13)
        }
      }
    }
    if (moved > 0) {
      this.trail.unshift({ ...this.pos })
      if (this.trail.length > 400) this.trail.pop()
      this.floated += moved
      if (this.shine && this.floated > 0.25) {
        this.floated = 0
        this.burst(this.pos.x, 0.25, this.pos.z, 3, 0.8)
      }
    }
    const goal = this.queue.length > 0 ? 1 : 0
    this.speed += (goal - this.speed) * Math.min(1, dt * 14)
    let turn = this.want - this.look
    while (turn > Math.PI) turn -= Math.PI * 2
    while (turn < -Math.PI) turn += Math.PI * 2
    this.look += turn * Math.min(1, dt * 13)
    const hero = this.hero.group
    const k = Math.min(1, dt * 8)
    this.sway.x += (this.lean.x - this.sway.x) * k
    this.sway.z += (this.lean.z - this.sway.z) * k
    hero.position.set(this.pos.x + this.sway.x, 0.02, this.pos.z + this.sway.z)
    hero.rotation.y = this.look
    this.hero.animate(t, this.speed)

    // The animals that are found hop after the unicorn, along its trail.
    this.pals.forEach((p, i) => {
      const g = p.fig.group
      if (!p.free) {
        g.position.y = 0.1 + Math.sin(t * 2 + i * 2) * 0.04
        g.rotation.y = Math.sin(t * 0.8 + i) * 0.5
        p.bubble.position.y = 0.34 + Math.sin(t * 2 + i * 2) * 0.04
        p.bubble.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.03)
        p.fig.animate(t + i, 0)
        return
      }
      const to = this.behind(p.back) ?? { x: p.x, z: p.z }
      const dx = to.x - p.x
      const dz = to.z - p.z
      const d = Math.hypot(dx, dz)
      const s = Math.min(d, dt * Math.max(3, d * 6))
      if (d > 0.005) {
        p.x += (dx / d) * s
        p.z += (dz / d) * s
        const a = Math.atan2(dx, dz)
        let r = a - g.rotation.y
        while (r > Math.PI) r -= Math.PI * 2
        while (r < -Math.PI) r += Math.PI * 2
        if (d > 0.03) g.rotation.y += r * Math.min(1, dt * 12)
      }
      g.position.set(p.x, 0.02, p.z)
      p.fig.animate(t + i * 0.13, d > 0.04 ? 1 : 0)
    })

    for (const g of this.gemAt.values()) {
      g.rotation.y = t * 1.6
      g.position.y = 0.3 + Math.sin(t * 2.2 + g.position.x) * 0.04
    }

    for (const [e, m] of this.gates) {
      if (m.gone) {
        const f = 1 - (t - m.gone) / 0.25
        if (f <= 0) {
          this.scene.remove(m.group)
          m.veil.geometry.dispose()
          m.veil.material.dispose()
          this.gates.delete(e)
          continue
        }
        m.group.scale.set(1, f, 1)
        continue
      }
      const on = m.group.userData.chosen as boolean
      m.group.scale.setScalar(Math.max(0.01, bounce(Math.min(1, (t - m.born) / 0.3))))
      m.veil.material.opacity = (on ? 0.62 : 0.34) + Math.sin(t * 4 + e) * 0.1
      const ask = m.arrow.userData.ask as boolean
      m.arrow.position.y = 0.78 + Math.sin(t * 5) * 0.05
      m.arrow.scale.setScalar(ask ? 1.15 + Math.sin(t * 5) * 0.12 : 0.7)
    }

    this.flying.forEach((b, i) => {
      if (b.life <= 0) return
      b.life -= dt
      b.vy -= 6 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.z += b.vz * dt
      const s = b.life > 0 ? b.size * Math.min(1, b.life * 3) : 0
      this.put(this.bits, i, [b.x, Math.max(0.03, b.y), b.z], [s, s, s], undefined, [-0.8, t * 4 + i, 0])
      this.bits.instanceMatrix.needsUpdate = true
    })
    this.drift(dt)
    if (this.lock.visible) this.lock.rotation.z = Math.sin(t * 2) * 0.06
    if (this.beam.visible) this.beam.material.opacity = 0.22 + Math.sin(t * 3) * 0.07
    this.aim(dt)
  }
  private sway: Point = { x: 0, z: 0 }

  private behind(d: number): Point | null {
    let left = d
    for (let i = 1; i < this.trail.length; i++) {
      const s = Math.hypot(this.trail[i].x - this.trail[i - 1].x, this.trail[i].z - this.trail[i - 1].z)
      if (s >= left) return this.trail[i]
      left -= s
    }
    return this.trail[this.trail.length - 1] ?? null
  }

  private drift(dt: number) {
    const way = this.o.world.drift
    const p = this.specks.geometry.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + (way ? way * dt * (0.3 + rnd(i, 21) * 0.4) : Math.sin(this.time + i) * dt * 0.12)
      if (y > 3) y = 0
      if (y < 0) y = 3
      p.setY(i, y)
      p.setX(i, p.getX(i) + Math.sin(this.time * 0.7 + i * 2) * dt * 0.1)
    }
    p.needsUpdate = true
  }

  private focusZ(): number {
    // Look a little ahead of the unicorn, but not past the ends of the maze.
    const h = this.o.maze.h
    const z = this.pos.z - 0.55
    return Math.min(0.45 - this.margin, Math.max(-(h - 1) - 0.9 + this.margin, z))
  }
  private margin = 1.2

  private aim(dt: number) {
    const z = this.focusZ()
    this.focus.z += (z - this.focus.z) * Math.min(1, dt * 3.5)
    const mid = -(this.o.maze.h - 1) / 2 - 0.6
    const i = this.intro
    const fz = this.focus.z * (1 - i) + mid * i
    const pitch = PITCH + 0.3 * i // from the ground, in radians
    const dist = this.far * (1 - i) + this.far * 1.75 * i
    this.camera.position.set(0, Math.sin(pitch) * dist, fz + Math.cos(pitch) * dist)
    this.camera.lookAt(0, 0.1, fz)
  }

  private resize() {
    const c = this.o.canvas
    const w = c.clientWidth
    const h = c.clientHeight
    if (w === 0 || h === 0) return
    this.renderer.setPixelRatio(this.stage.ratio)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    // The whole width of the maze fits. If a bit more distance shows all of
    // its depth too, the camera takes it; a deeper maze scrolls along.
    const half = Math.tan((this.camera.fov * Math.PI) / 360)
    const wide = (this.o.maze.w / 2 + 0.35) / (half * this.camera.aspect) + 0.3
    const deep = (((this.o.maze.h + 1.3) / 2) * Math.sin(PITCH)) / half + 0.8
    this.far = Math.max(wide, Math.min(deep, wide * 1.22), 5.5)
    // Half of the depth that is in view, for the ends of the scroll.
    this.margin = Math.min((this.o.maze.h - 1) / 2 + 0.4, (this.far * half) / Math.sin(PITCH) - 0.85)
  }

  // ---- the browser ---------------------------------------------------------

  private lostTimer = 0
  private onLost = (e: Event) => {
    e.preventDefault() // else it never comes back
    if (!document.hidden) this.lostTimer = window.setTimeout(this.o.onLost, 1500)
  }
  private onBack = () => {
    window.clearTimeout(this.lostTimer)
    this.o.onLost()
  }
  private onShow = () => {
    this.last = 0
    if (!document.hidden && this.stage.lost) this.lostTimer = window.setTimeout(this.o.onLost, 1500)
  }

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY }
  }
  private onUp = (e: PointerEvent) => {
    const d = this.down
    this.down = null
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 24) return
    const r = this.o.canvas.getBoundingClientRect()
    const ray = new Raycaster()
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera)
    // An arrow floats above its gate: a tap near one is a tap on it.
    let near: { cell: number; d: number } | null = null
    for (const m of this.gates.values()) {
      if (m.gone || !m.arrow.visible) continue
      const v = new Vector3(m.group.position.x, 0.6, m.group.position.z).project(this.camera)
      const px = Math.hypot(r.left + ((v.x + 1) / 2) * r.width - e.clientX, r.top + ((1 - v.y) / 2) * r.height - e.clientY)
      if (px < 30 && (!near || px < near.d)) near = { cell: m.gate.to ?? -1, d: px }
    }
    if (near) return this.o.onTap(near.cell)
    const hit = ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), 0), new Vector3())
    if (!hit) return this.o.onTap(-2)
    const { w, h } = this.o.maze
    const x = Math.round(hit.x + (w - 1) / 2)
    const y = Math.round(-hit.z)
    // The castle stands behind the maze, and its towers reach far back.
    if (y >= h && Math.abs(x - (this.o.maze.exit % w)) <= 1) return this.o.onTap(-1)
    this.o.onTap(x < 0 || x >= w || y < 0 || y >= h ? -2 : y * w + x)
  }
}

// ---- shapes and small helpers ---------------------------------------------

const TINT = new Color()
const ICO = new IcosahedronGeometry(1, 1)
const BOX = new BoxGeometry(1, 1, 1)
const GEM = new OctahedronGeometry(1, 0)
const POST = new CylinderGeometry(0.035, 0.045, 0.52, 8)

const ARROW = (() => {
  const s = new Shape()
  s.moveTo(0, 0.24)
  s.lineTo(0.22, 0)
  s.lineTo(0.09, 0)
  s.lineTo(0.09, -0.2)
  s.lineTo(-0.09, -0.2)
  s.lineTo(-0.09, 0)
  s.lineTo(-0.22, 0)
  return new ShapeGeometry(s)
})()

const STAR = (() => {
  const s = new Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1
    const a = (i * Math.PI) / 5
    if (i === 0) s.moveTo(Math.sin(a) * r, Math.cos(a) * r)
    else s.lineTo(Math.sin(a) * r, Math.cos(a) * r)
  }
  return new ShapeGeometry(s)
})()

// A fixed "random" number from 0 to 1 for a place, so a maze looks the
// same when it is drawn again.
function rnd(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7 + 1.3) * 43758.5453
  return s - Math.floor(s)
}

// Instances cannot have a glow in their own colour: a little grey light does.
const glowing = (n: number) => new MeshLambertMaterial(n ? { emissive: new Color('#ffffff'), emissiveIntensity: n * 0.5 } : {})

const DECOR: Record<MazeWorld['decor']['shape'], () => BufferGeometry> = {
  leaf: () => new IcosahedronGeometry(1, 1),
  snow: () => new IcosahedronGeometry(1, 1),
  puff: () => new IcosahedronGeometry(1, 1),
  drop: () => new SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
  crystal: () => new ConeGeometry(1, 1, 5),
  coral: () => new ConeGeometry(1, 1, 7),
  star: () => new OctahedronGeometry(1, 0),
}

// The size of a decoration, and its height above the ground.
function decorAt(shape: MazeWorld['decor']['shape'], r: number): [[number, number, number], number] {
  switch (shape) {
    case 'leaf': return [[0.13 + r * 0.04, 0.12 + r * 0.05, 0.13 + r * 0.04], WALL_H - 0.02]
    case 'puff': return [[0.17 + r * 0.05, 0.14 + r * 0.06, 0.17 + r * 0.05], WALL_H - 0.08]
    case 'snow': return [[0.13 + r * 0.03, 0.06 + r * 0.03, 0.13 + r * 0.03], WALL_H + 0.03]
    case 'drop': return [[0.1 + r * 0.03, 0.12 + r * 0.03, 0.1 + r * 0.03], WALL_H + 0.03]
    case 'crystal': return [[0.06 + r * 0.04, 0.22 + r * 0.24, 0.06 + r * 0.04], WALL_H + 0.1]
    case 'coral': return [[0.08 + r * 0.04, 0.16 + r * 0.16, 0.08 + r * 0.04], WALL_H + 0.08]
    case 'star': return [[0.05 + r * 0.04, 0.07 + r * 0.05, 0.05 + r * 0.04], WALL_H + 0.12]
  }
}

const PROP: Record<MazeWorld['props'], () => BufferGeometry> = {
  tree: () => new IcosahedronGeometry(0.42, 1),
  pine: () => new ConeGeometry(0.42, 1, 8),
  lolly: () => new SphereGeometry(0.32, 14, 10),
  crystal: () => new ConeGeometry(0.22, 1, 5),
  weed: () => new ConeGeometry(0.1, 1.2, 6),
  puff: () => new IcosahedronGeometry(0.45, 1),
  pumpkin: () => new SphereGeometry(0.34, 10, 8).scale(1, 0.75, 1) as BufferGeometry,
  planet: () => new SphereGeometry(0.28, 16, 12),
}

function sky([top, bottom]: [string, string]): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, 128)
  grad.addColorStop(0, top)
  grad.addColorStop(1, bottom)
  g.fillStyle = grad
  g.fillRect(0, 0, 4, 128)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

function dot(): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(16, 16, 1, 16, 16, 15)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 32, 32)
  return new CanvasTexture(c)
}

// ---- pictures of the animals ------------------------------------------------

// portraits draws every animal once, for the pages around the game: per
// world and per colour a small picture (a data URL).
let made: Record<string, string> | null = null
export function portraits(stage: Stage): Record<string, string> {
  if (made) return made
  const out: Record<string, string> = {}
  const { renderer } = stage
  const scene = new Scene()
  scene.add(new HemisphereLight('#ffffff', '#d8c8ff', 2.4))
  const sun = new DirectionalLight('#fff4e0', 2)
  sun.position.set(-2, 4, 4)
  scene.add(sun)
  const camera = new PerspectiveCamera(24, 1, 0.1, 10)
  camera.position.set(0, 0.6, 1.5)
  camera.lookAt(0, 0.255, 0)
  renderer.setPixelRatio(1)
  renderer.setSize(180, 180, false)
  renderer.setClearColor('#000000', 0)
  for (const w of MAZE_WORLDS) {
    w.palColors.forEach((c, i) => {
      const f = pal(w.pal, c)
      f.group.rotation.y = 0.45
      f.animate(0, 0)
      scene.add(f.group)
      renderer.render(scene, camera)
      out[`${w.key}/${i}`] = stage.canvas.toDataURL('image/png')
      scene.remove(f.group)
    })
  }
  freeModels()
  if (!stage.lost) made = out
  return out
}
