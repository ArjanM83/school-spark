// npm test (node --test). Walks through many mazes, with choices that are
// partly clever and partly random, and with mistakes.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DETOUR, makeMaze, seeded, sizeOf, Walk, type Gate } from './maze.ts'

type Stats = { sums: number; choices: number; back: number; shut: number; misses: number; bloomed: number; max: number }

function play(level: number, seed: number, clever: number, wrong: number, st: Stats) {
  const random = seeded(seed)
  const m = makeMaze(level, random)
  assert.equal(m.length, sizeOf(level).length)
  const w = new Walk(m)
  assert.equal(w.left(), m.length)
  assert.equal(w.gates(m.start).length, 1)
  const missed: { edge: number; due: number }[] = []
  let n = 0
  while (!w.finished) {
    assert.ok(n < 150, 'too long')
    let here = w.gates(w.at)
    if (here.length === 0) {
      const c = w.nearest()
      assert.notEqual(c, null)
      st.back += w.walkTo(c!).length
      here = w.gates(w.at)
    }
    if (here.length > 1 || !w.useful(here[0])) st.choices++
    // Only wrong turns from here: the player may run back instead.
    if (random() < clever && !here.some((g) => w.useful(g))) {
      st.back += w.walkTo(w.nearest()!).length
      here = w.gates(w.at)
    }
    let g: Gate = here[Math.floor(random() * here.length)]
    if (random() < clever) {
      let best = Infinity
      for (const f of here) {
        const l = w.useful(f) ? 0 : 1
        if (l < best) [best, g] = [l, f]
      }
    }
    n++
    const due = missed.findIndex((x) => x.due <= n)
    if (random() < wrong) {
      st.misses++
      const before = w.left()
      if (w.close(g)) {
        st.shut++
        missed.push({ edge: g.edge, due: n + 3 })
      }
      assert.ok(w.left() <= before + DETOUR)
      continue
    }
    if (due >= 0 && w.bloom(missed.splice(due, 1)[0].edge)) st.bloomed++
    w.pass(g)
    assert.ok(w.finished || w.left() < Infinity)
  }
  assert.equal(w.found.length, 3)
  st.sums += n
  st.max = Math.max(st.max, n)
}

// RUNS and LEVEL (environment): more mazes, or one level only.
const RUNS = Number(process.env.RUNS ?? 15)
const LEVELS = process.env.LEVEL ? [Number(process.env.LEVEL)] : [1, 3, 6, 12]

for (const level of LEVELS) {
  test(`level ${level}`, () => {
    const st: Stats = { sums: 0, choices: 0, back: 0, shut: 0, misses: 0, bloomed: 0, max: 0 }
    const N = RUNS
    for (let i = 0; i < N; i++) play(level, level * 1000 + i, 0.75, 0.07, st)
    console.log(`level ${level}: ${(st.sums / N).toFixed(1)} sums (max ${st.max}), ${(st.choices / N).toFixed(1)} choices, ${(st.back / N).toFixed(1)} cells back, ${st.shut} of ${st.misses} mistakes closed a passage, ${st.bloomed} bloomed`)
  })
}

test('without wrong turns and mistakes a maze takes exactly its length', () => {
  const st: Stats = { sums: 0, choices: 0, back: 0, shut: 0, misses: 0, bloomed: 0, max: 0 }
  for (let i = 0; i < 10; i++) play(3, i, 1, 0, st)
  assert.equal(st.sums, 10 * sizeOf(3).length)
})

test('the same seed gives the same maze', () => {
  assert.deepEqual(makeMaze(5, seeded(7)), makeMaze(5, seeded(7)))
})
