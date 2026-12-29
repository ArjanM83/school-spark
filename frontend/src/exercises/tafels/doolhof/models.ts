// The figures of the Doolhof, built from simple shapes: the unicorn of the
// player (in the colours of the chosen avatar) and the animals that are
// lost in the maze. They look towards +z and stand on y = 0.
import {
  BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, Mesh, MeshLambertMaterial, SphereGeometry, TorusGeometry,
} from 'three'
import type { UnicornDef } from '../../../lib/api'
import type { PalKind } from './worlds'

const BALL = new SphereGeometry(1, 14, 10)
const CONE = new ConeGeometry(1, 1, 10)
const ROD = new CylinderGeometry(1, 1, 1, 8)

const mats = new Map<string, MeshLambertMaterial>()
// One material per colour; glow adds light of its own.
export function paint(color: string, glow = 0): MeshLambertMaterial {
  const k = `${color}/${glow}`
  let m = mats.get(k)
  if (!m) {
    m = new MeshLambertMaterial({ color, emissive: new Color(color), emissiveIntensity: glow })
    mats.set(k, m)
  }
  return m
}

// freeModels gives the memory on the phone back; the shapes and colours are
// made ready again when they are used the next time.
export function freeModels() {
  for (const m of mats.values()) m.dispose()
  mats.clear()
  for (const g of [BALL, CONE, ROD]) g.dispose()
}

type V = [number, number, number]
function part(g: Group, geo: BufferGeometry, mat: MeshLambertMaterial, at: V, size: V | number, turn?: V): Mesh {
  const m = new Mesh(geo, mat)
  m.position.set(...at)
  if (typeof size === 'number') m.scale.setScalar(size)
  else m.scale.set(...size)
  if (turn) m.rotation.set(...turn)
  m.castShadow = true
  g.add(m)
  return m
}

export type Figure = { group: Group; animate: (t: number, speed: number) => void }

export function unicorn(u: UnicornDef): Figure {
  const group = new Group()
  const body = new Group()
  group.add(body)
  const skin = paint(u.body, 0.12)
  const snout = paint(u.snout, 0.12)
  const mane = (i: number) => paint(u.mane[i % u.mane.length], 0.18)
  const dark = new Color(u.body).getHSL({ h: 0, s: 0, l: 0 }).l < 0.4
  const eye = paint(dark ? '#fff7d6' : '#3b2a4a', dark ? 0.5 : 0)
  const horn = paint(u.horn, 0.45)

  part(body, BALL, skin, [0, 0.3, -0.05], [0.155, 0.15, 0.22])
  part(body, ROD, skin, [0, 0.42, 0.12], [0.075, 0.2, 0.08], [0.45, 0, 0])
  // The head is big, as in the drawing of the avatar.
  const head = new Group()
  head.position.set(0, 0.55, 0.19)
  body.add(head)
  part(head, BALL, skin, [0, 0, 0], [0.165, 0.155, 0.16])
  part(head, BALL, snout, [0, -0.055, 0.12], [0.1, 0.08, 0.085])
  for (const s of [-1, 1]) {
    part(head, BALL, eye, [s * 0.095, 0.02, 0.125], [0.026, 0.034, 0.02])
    part(head, CONE, skin, [s * 0.1, 0.16, -0.02], [0.04, 0.11, 0.03], [0, 0, -s * 0.3])
    part(head, BALL, paint('#ff8fbf', 0.1), [s * 0.12, -0.045, 0.1], [0.026, 0.016, 0.014])
  }
  part(head, CONE, horn, [0, 0.24, 0.09], [0.036, 0.24, 0.036], [0.4, 0, 0])
  // Forelock, and the mane down the neck.
  part(head, BALL, mane(0), [-0.05, 0.14, 0.05], 0.06)
  part(head, BALL, mane(1), [0.045, 0.145, 0.04], 0.06)
  const down: V[] = [[0, 0.13, -0.07], [-0.03, 0.06, -0.14], [0.03, -0.03, -0.16], [-0.02, -0.12, -0.17], [0.02, -0.2, -0.2]]
  down.forEach((p, i) => part(head, BALL, mane(i), p, 0.078 - i * 0.005))

  const tail = new Group()
  tail.position.set(0, 0.35, -0.24)
  body.add(tail)
  for (let i = 0; i < 5; i++) part(tail, BALL, mane(i), [0, -0.015 * i * i, -0.05 * i], 0.055 + (i === 2 || i === 3 ? 0.014 : 0) - (i === 4 ? 0.015 : 0))

  const legs = [[-0.08, 0.1], [0.08, 0.1], [-0.08, -0.17], [0.08, -0.17]].map(([x, z]) => {
    const leg = new Group()
    leg.position.set(x, 0.24, z)
    part(leg, ROD, skin, [0, -0.1, 0], [0.04, 0.2, 0.04])
    part(leg, ROD, mane(0), [0, -0.205, 0], [0.046, 0.045, 0.046])
    body.add(leg)
    return leg
  })

  const wings: Group[] = []
  if (u.wings) {
    for (const s of [-1, 1]) {
      const w = new Group()
      w.position.set(s * 0.12, 0.4, -0.02)
      for (let i = 0; i < 3; i++) {
        part(w, BALL, u.rainbow ? mane(i) : paint('#ffffff', 0.2), [s * (0.1 + i * 0.045), 0.05 - i * 0.03, -0.03 - i * 0.06], [0.13 - i * 0.02, 0.02, 0.055], [0, s * 0.35, s * 0.35])
      }
      body.add(w)
      wings.push(w)
    }
  }
  if (u.accessory === 'crown' || u.accessory === 'tiara') {
    const m = new Mesh(new TorusGeometry(0.085, 0.018, 6, 16), paint('#ffcc33', 0.4))
    m.position.set(0, 0.15, -0.005)
    m.rotation.x = Math.PI / 2 - 0.2
    head.add(m)
  }

  return {
    group,
    animate: (t, speed) => {
      const run = Math.min(1, speed)
      const beat = t * 19
      legs.forEach((l, i) => (l.rotation.x = Math.sin(beat + (i % 3 === 0 ? 0 : Math.PI)) * 0.85 * run))
      body.position.y = Math.abs(Math.sin(beat)) * 0.07 * run + Math.sin(t * 2.4) * 0.008
      body.rotation.x = Math.sin(beat) * 0.07 * run
      head.rotation.z = Math.sin(t * 1.7) * 0.05 * (1 - run)
      tail.rotation.y = Math.sin(t * (3 + run * 12)) * 0.35
      wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.25 + Math.sin(t * (4 + run * 22)) * (0.15 + run * 0.4))))
    },
  }
}

export function pal(kind: PalKind, [a, b]: [string, string]): Figure {
  const group = new Group()
  const g = new Group()
  group.add(g)
  const skin = paint(a, 0.14)
  const extra = paint(b, 0.18)
  const black = paint('#2f2340')
  const white = paint('#ffffff', 0.15)
  const flaps: Mesh[] = []
  // Body and head, then what makes the animal.
  part(g, BALL, skin, [0, 0.12, -0.03], [0.115, 0.115, 0.135])
  const y = 0.3
  part(g, BALL, skin, [0, y, 0.05], 0.125)
  for (const s of [-1, 1]) {
    part(g, BALL, black, [s * 0.05, y + 0.02, 0.163], [0.018, 0.024, 0.012])
    part(g, BALL, kind === 'schildpad' || kind === 'draakje' ? skin : kind === 'lam' ? extra : skin, [s * 0.07, 0.03, 0.06], [0.04, 0.03, 0.055])
  }
  switch (kind) {
    case 'konijn':
      for (const s of [-1, 1]) {
        flaps.push(part(g, BALL, skin, [s * 0.05, y + 0.19, 0.01], [0.035, 0.125, 0.025], [0, 0, -s * 0.18]))
        part(g, BALL, extra, [s * 0.052, y + 0.19, 0.028], [0.018, 0.09, 0.014], [0, 0, -s * 0.18])
      }
      part(g, BALL, extra, [0, y - 0.015, 0.175], 0.017)
      part(g, BALL, white, [0, 0.13, -0.17], 0.05)
      break
    case 'pinguin':
      part(g, BALL, white, [0, 0.12, 0.02], [0.09, 0.1, 0.11])
      part(g, BALL, white, [0, y - 0.015, 0.085], [0.095, 0.085, 0.09])
      part(g, CONE, extra, [0, y - 0.02, 0.2], [0.03, 0.07, 0.022], [Math.PI / 2, 0, 0])
      for (const s of [-1, 1]) flaps.push(part(g, BALL, skin, [s * 0.12, 0.15, -0.02], [0.022, 0.085, 0.05], [0, 0, s * 0.4]))
      break
    case 'beertje':
      for (const s of [-1, 1]) {
        part(g, BALL, skin, [s * 0.09, y + 0.1, 0.03], 0.048)
        part(g, BALL, extra, [s * 0.09, y + 0.1, 0.06], 0.026)
      }
      part(g, BALL, extra, [0, y - 0.035, 0.155], [0.05, 0.036, 0.03])
      part(g, BALL, black, [0, y - 0.02, 0.183], 0.013)
      break
    case 'draakje':
      for (const s of [-1, 1]) {
        part(g, CONE, extra, [s * 0.055, y + 0.14, 0.02], [0.024, 0.09, 0.024], [0, 0, -s * 0.3])
        flaps.push(part(g, BALL, extra, [s * 0.16, 0.2, -0.07], [0.1, 0.018, 0.06], [0, s * 0.4, s * 0.5]))
      }
      part(g, BALL, skin, [0, y - 0.035, 0.15], [0.062, 0.045, 0.05])
      for (let i = 0; i < 3; i++) part(g, CONE, extra, [0, 0.24 - i * 0.045, -0.1 - i * 0.05], [0.022, 0.06, 0.022], [-0.8, 0, 0])
      part(g, CONE, skin, [0, 0.1, -0.22], [0.045, 0.17, 0.045], [-Math.PI / 2, 0, 0])
      break
    case 'schildpad':
      part(g, BALL, extra, [0, 0.16, -0.05], [0.16, 0.12, 0.17])
      for (const [x, z] of [[0, -0.05], [-0.08, -0.12], [0.08, -0.12], [-0.08, 0.02], [0.08, 0.02]]) part(g, BALL, paint('#e8a35c', 0.15), [x, 0.235 + (x ? -0.02 : 0.03), z], [0.036, 0.014, 0.036])
      break
    case 'lam':
      for (const [x, yy, z, r] of [[-0.07, 0.17, -0.08, 0.07], [0.07, 0.17, -0.08, 0.07], [0, 0.21, -0.05, 0.075], [0, 0.15, -0.14, 0.07], [-0.05, y + 0.1, 0.02, 0.055], [0.05, y + 0.1, 0.02, 0.055], [0, y + 0.12, 0.05, 0.06]]) part(g, BALL, white, [x, yy, z], r)
      part(g, BALL, paint('#ffe0d2', 0.12), [0, y - 0.015, 0.1], [0.085, 0.085, 0.07])
      for (const s of [-1, 1]) flaps.push(part(g, BALL, extra, [s * 0.13, y + 0.03, 0.03], [0.05, 0.02, 0.03], [0, 0, -s * 0.4]))
      break
    case 'vosje':
    case 'katje':
      for (const s of [-1, 1]) {
        part(g, CONE, skin, [s * 0.075, y + 0.13, 0.03], [0.045, 0.1, 0.03], [0, 0, -s * 0.2])
        if (kind === 'vosje') part(g, BALL, extra, [s * 0.05, y - 0.045, 0.12], [0.055, 0.045, 0.05])
      }
      part(g, BALL, kind === 'vosje' ? black : paint('#ff8fc7'), [0, y - 0.02, 0.178], 0.015)
      flaps.push(part(g, BALL, kind === 'vosje' ? skin : extra, [0, 0.17, -0.21], kind === 'vosje' ? [0.055, 0.06, 0.12] : [0.028, 0.028, 0.13], [0.6, 0, 0]))
      if (kind === 'vosje') part(g, BALL, extra, [0, 0.235, -0.29], 0.042)
      else part(g, CONE, extra, [0, y + 0.17, 0.05], [0.03, 0.08, 0.03])
      break
  }
  const rest = flaps.map((f) => f.rotation.z)
  return {
    group,
    animate: (t, speed) => {
      const run = Math.min(1, speed)
      g.position.y = Math.abs(Math.sin(t * 13)) * 0.12 * run + Math.abs(Math.sin(t * 2.6)) * 0.02
      flaps.forEach((f, i) => (f.rotation.z = rest[i] + Math.sin(t * (5 + run * 14) + i) * 0.16))
    },
  }
}
