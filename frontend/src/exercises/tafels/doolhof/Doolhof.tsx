// Doolhof: find the three animals in a maze and bring them to the castle.
// Every step to a new place in the maze goes through a gate, and a gate
// opens with a sum. A round is one maze; its number (level) goes up with
// every maze that is finished, and every next maze is in another world.
//
//   maze.ts    the maze and the walk through it: the rules
//   view.ts    the 3D drawing (three.js, loaded for this game only)
//   flat.ts    a plain drawing, when the browser cannot do WebGL
//   worlds.ts  the worlds and their animals
//   stage.ts   loading view.ts, and the canvas the pages share
//
// This page holds the sums and decides what happens; the drawing follows
// and is never waited for. The next sum is there about a third of a second
// after a right answer, while the unicorn still runs.
//
// At a fork the player first chooses the way (arrows in the place of the
// number pad) and only then sees the sum, so the time of a sum is never
// thinking about the maze. A sum that is not answered yet stays when the
// player walks to another gate.
//
// A wrong sum comes back three sums later, until it is right (at most
// RETURNS times); the castle asks the ones that are still left. The hedge
// that grew in its passage blooms and opens again with the right answer.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Avatar, DotGroups, Loading, NumPad, SoundButton, StarCount, StarIcon, TopBar, useUnicorn, useWaiting } from '../../../components/common'
import { api, insist, points, type FinishResult, type Player, type Progress } from '../../../lib/api'
import { confetti } from '../../../lib/confetti'
import { setPresence } from '../../../lib/presence'
import { go } from '../../../lib/router'
import { sfx } from '../../../lib/sound'
import { Result, StopModal, type Logged } from '../Play'
import { comfort, makePicker, type Sum } from '../questions'
import { tablesOf } from '../Setup'
import { FlatView } from './flat'
import { makeMaze, seeded, Walk, type Dir, type Gate } from './maze'
import { dropStage, holdStage, loadView, reloadOnce } from './stage'
import type { View } from './view'
import { colorOfLevel, MAZE_WORLDS, worldOfLevel, type MazeWorld } from './worlds'

const NAME = 'Doolhof'
const FLY_MS = 2300
const NEXT_MS = 350 // from a right answer to the next sum
const FOUND_MS = 900 // the same, when an animal was found
const CARD_MS = 800 // how long the right answer stays at least
const END_MS = 2000
const RETURNS = 3

type Miss = { s: Sum; due: number; times: number; edge: number | null }
type Pics = Record<string, string>

const home = (p: Player) => `p/${p.id}/rekenen/tafels/spel/doolhof`
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- the page before the maze: the next one, and the animals so far ---------

export function DoolhofPage({ player, playing, onPlayer }: { player: Player; playing: boolean; onPlayer: (p: Player) => void }) {
  return playing ? <Mazes player={player} onPlayer={onPlayer} /> : <Home player={player} />
}

function Home({ player }: { player: Player }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [pics, setPics] = useState<Pics>({})
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let gone = false
    const me = {}
    Promise.allSettled([
      api.progress(player.id, 'tafels').then((p) => !gone && setProgress(p)),
      loadView().then((m) => !gone && setPics(m.portraits(holdStage(m, me)))),
    ]).then(() => !gone && setReady(true))
    return () => {
      gone = true
      dropStage(me)
    }
  }, [player.id])
  if (!ready) return <Loading />
  const done = progress?.mazes ?? 0
  const level = done + 1
  const world = worldOfLevel(level)
  const tables = tablesOf(player, progress)
  return (
    <div className="page narrow">
      <TopBar back={() => go(`p/${player.id}/rekenen/tafels`)} title="Doolhof" right={<StarCount n={player.stars} />} />
      <button className="dh-next" style={skyOf(world)} onClick={() => { sfx.magic(); go(`${home(player)}/spelen`) }}>
        <span className="dh-next-num">Doolhof {level}</span>
        <span className="dh-next-title">{world.title}</span>
        <Trio pics={pics} world={world} color={colorOfLevel(level)} size={84} hidden />
        <span className="dh-next-text">Zoek de drie {world.pals} en breng ze naar het kasteel!</span>
        <span className="big-btn pink">Start!</span>
        <span className="dh-next-tables">{tables.length === 1 ? 'Tafel' : 'Tafels'} van {tables.join(', ')}</span>
      </button>
      <section className="card">
        <h2 className="section-title center">{done > 0 ? `Je hebt ${done * 3} dieren gered!` : 'Wie ga jij redden?'}</h2>
        <div className="dh-album">
          {MAZE_WORLDS.map((w, i) => (
            <div key={w.key} className="dh-land" style={skyOf(w)}>
              <div className="dh-land-title">{w.title}</div>
              {w.palColors.map((_, c) => {
                const got = done >= c * MAZE_WORLDS.length + i + 1
                // The gold ones stay a surprise until the player gets close.
                return c === 0 || got || done >= (c - 1) * MAZE_WORLDS.length + i + 1
                  ? <Trio key={c} pics={pics} world={w} color={c} size={44} hidden={!got} /> : null
              })}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

const skyOf = (w: MazeWorld) => ({ background: `linear-gradient(180deg, ${w.sky[0]}, ${w.sky[1]})` })

function Pal({ pics, world, color, size, hidden }: { pics: Pics; world: MazeWorld; color: number; size: number; hidden?: boolean }) {
  const src = pics[`${world.key}/${color}`]
  return src
    ? <img className={`dh-pal ${hidden ? 'hid' : ''}`} src={src} width={size} height={size} alt="" draggable={false} />
    : <span className={`dh-pal dot ${hidden ? 'hid' : ''}`} style={{ width: size * 0.7, height: size * 0.7, background: world.palColors[color][0] }} />
}

function Trio(p: { pics: Pics; world: MazeWorld; color: number; size: number; hidden?: boolean }) {
  return <span className="dh-trio">{[0, 1, 2].map((i) => <Pal key={i} {...p} />)}</span>
}

// ---- the mazes, one after another -------------------------------------------

function Mazes({ player, onPlayer }: { player: Player; onPlayer: (p: Player) => void }) {
  const [run, setRun] = useState(0)
  const [round, setRound] = useState<{ run: number; progress: Progress } | null>(null)
  const [failed, setFailed] = useState(false)
  // The next maze asks for the progress again: it has the next number, and
  // the sums follow how the player does now. The result stays in view.
  useEffect(() => {
    let gone = false
    setFailed(false)
    api.progress(player.id, 'tafels').then((progress) => !gone && setRound({ run, progress })).catch(() => !gone && setFailed(true))
    return () => { gone = true }
  }, [player.id, run])
  useWaiting(!round && !failed)
  if (failed) return <Oops player={player} text="de app kan de server niet vinden" />
  if (!round) return null
  return <Round key={round.run} player={player} progress={round.progress} onPlayer={onPlayer} next={() => setRun(run + 1)} />
}

function Oops({ player, text, again }: { player: Player; text: string; again?: () => void }) {
  return (
    <div className="page narrow">
      <TopBar back={() => go(home(player))} title="Oeps" />
      <div className="card empty">Er ging iets mis: {text}. Probeer het nog eens.
        {again && <div className="form-actions"><button className="big-btn pink" onClick={again}>Probeer opnieuw</button></div>}
      </div>
    </div>
  )
}

type Card = { s: Sum; word: string; shut: boolean }

function Round({ player, progress, onPlayer, next }: { player: Player; progress: Progress; onPlayer: (p: Player) => void; next: () => void }) {
  const level = (progress.mazes ?? 0) + 1
  const world = worldOfLevel(level)
  const color = colorOfLevel(level)
  const avatar = useUnicorn(player.avatar)
  const tables = useMemo(() => tablesOf(player, progress), []) // eslint-disable-line react-hooks/exhaustive-deps
  // The same player gets the same maze for a number until it is finished.
  const walk = useMemo(() => new Walk(makeMaze(level, seeded(player.id * 7919 + level))), []) // eslint-disable-line react-hooks/exhaustive-deps
  const picker = useMemo(() => makePicker(tables, progress.cells), []) // eslint-disable-line react-hooks/exhaustive-deps

  const [phase, setPhase] = useState<'load' | 'fly' | 'play' | 'end' | 'done'>('load')
  const [ask, setAsk] = useState<{ gates: Gate[]; back: boolean } | null>(null)
  const [q, setQ] = useState<Sum | null>(null)
  const [answer, setAnswer] = useState('')
  const [good, setGood] = useState(0) // the points of the answer that was just right
  const [card, setCard] = useState<Card | null>(null)
  const [score, setScore] = useState(0)
  const [found, setFound] = useState(0)
  const [gems, setGems] = useState(0)
  const [log, setLog] = useState<Logged[]>([])
  const [stop, setStop] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<FinishResult | null>(null)
  const [pics, setPics] = useState<Pics>({})

  const host = useRef<HTMLDivElement>(null)
  const view = useRef<View | null>(null)
  const timers = useRef<number[]>([])
  const roundId = useRef<Promise<number> | null>(null)
  const roundNo = useRef(0)
  const pending = useRef<Promise<unknown>>(Promise.resolve())
  // The state of the game that the timers and the drawing also need at once.
  const g = useRef({
    phase: 'load' as string, gate: null as Gate | null, q: null as Sum | null, busy: false, asked: 0, streak: 0, asking: null as Gate[] | null,
    misses: new Map<string, Miss>(), later: [] as { s: Sum; due: number }[], last: [] as string[], spent: 0, since: 0, cardAt: 0, askAt: 0, padAt: 0, stop: false,
  }).current

  const wait = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
  const enter = (p: typeof phase) => {
    g.phase = p
    setPhase(p)
  }

  // ---- the drawing -----------------------------------------------------------

  const tap = useRef<(cell: number) => void>(() => {})
  useEffect(() => {
    let gone = false
    const box = host.current!
    const me = {}

    async function make(warm: boolean): Promise<View> {
      const base = { walk, world, color, avatar: avatar!, reduced: still(), onTap: (c: number) => tap.current(c) }
      try {
        const m = await loadView()
        if (gone) throw new Error('gone')
        const stage = holdStage(m, me)
        setPics(m.portraits(stage))
        box.append(stage.canvas)
        const v = new m.MazeView(stage, { ...base, onLost: remake })
        // Not longer than a moment: a slow phone just starts a bit later.
        if (warm) await Promise.race([v.warm(), new Promise((r) => window.setTimeout(r, 1500))])
        return v
      } catch (e) {
        if (!gone) console.error('doolhof without WebGL', e)
        return new FlatView(box, base)
      }
    }
    // The browser took the drawing away (another app, a locked phone): make a
    // new one of the maze as it is now. The sum and the pad just go on, so
    // nothing may come between making the view and using it.
    async function remake() {
      view.current?.dispose()
      view.current = null
      box.replaceChildren()
      const v = await make(false)
      if (gone) return v.dispose()
      view.current = v
      draw()
    }
    async function start() {
      try {
        await loadView()
      } catch {
        if (reloadOnce()) return
      }
      await seen(box, () => gone)
      if (gone) return
      document.documentElement.classList.add('dh-on')
      const v = await make(true)
      if (gone) return v.dispose()
      view.current = v
      begin()
    }
    start()
    return () => {
      gone = true
      timers.current.forEach(clearTimeout)
      timers.current = []
      view.current?.dispose()
      view.current = null
      document.documentElement.classList.remove('dh-on')
      dropStage(me)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const draw = () => {
    const v = view.current
    if (!v || g.phase !== 'play') return
    v.show(walk.frontier(), g.asking ? null : g.gate, g.asking ?? [])
  }

  // ---- the game ----------------------------------------------------------------

  // The drawing is there: start the round, and fly over the maze.
  function begin() {
    if (roundId.current) return
    roundId.current = api.startRound({ player_id: player.id, exercise: 'tafels', mode: 'doolhof', settings: { tables, level } }).then((r) => {
      roundNo.current = r.id
      return r.id
    })
    roundId.current.catch((e) => setError((e as Error).message))
    const ms = still() ? 1200 : FLY_MS
    enter('fly')
    sfx.shimmer()
    view.current?.fly(ms)
    wait(ms, play)
  }
  function play() {
    if (g.phase !== 'fly') return
    enter('play')
    advance()
  }

  // What now? One way on that makes sense: its sum. A dead end: run back.
  // Otherwise the player chooses.
  function advance() {
    if (g.phase !== 'play') return
    g.busy = false
    let gates = walk.gates(walk.at)
    if (gates.length === 0) {
      view.current?.walk(walk.walkTo(walk.nearest()!))
      gates = walk.gates(walk.at)
    }
    if (gates.length === 1 && walk.useful(gates[0])) return choose(gates[0])
    choice(gates)
  }

  function choice(gates: Gate[]) {
    pauseClock()
    g.asking = gates
    g.askAt = Date.now()
    g.gate = null
    setQ(null)
    setGood(0)
    setAsk({ gates, back: !gates.some((x) => walk.useful(x)) })
    draw()
  }

  function choose(gate: Gate) {
    pauseClock() // a sum that was open keeps its time
    g.asking = null
    g.gate = gate
    if (!g.q) {
      g.q = nextSum(gate)
      g.spent = 0
      g.last = [...g.last.slice(-1), g.q.item]
      setAnswer('')
      if (player.role !== 'ouder') setPresence(player.id, `Speelt ${NAME} ${level}`, `${g.q.a} × ${g.q.t}`, roundNo.current)
    }
    setAsk(null)
    setGood(0)
    setQ(g.q)
    draw()
    // The clock starts when the sum is really on the screen.
    runClock()
    requestAnimationFrame(() => { if (g.since) g.since = Date.now() })
  }
  // The clock runs only while a sum can be answered: not while choosing, not
  // under the stop window, not while the page is out of sight.
  const runClock = () => {
    if (g.q && !g.asking && !g.busy && !g.stop && !document.hidden && !g.since) g.since = Date.now()
  }
  const pauseClock = () => {
    if (g.since) g.spent += Date.now() - g.since
    g.since = 0
  }

  g.stop = stop
  useEffect(() => {
    const on = () => (stop || document.hidden ? pauseClock() : runClock())
    on()
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [stop]) // eslint-disable-line react-hooks/exhaustive-deps

  // Walk to a gate somewhere else in the open part of the maze.
  function moveTo(gate: Gate) {
    if (gate.from !== walk.at) view.current?.walk(walk.walkTo(gate.from))
    sfx.tap()
    choose(gate)
  }

  // Run back from a wrong turn.
  function back() {
    g.padAt = Date.now()
    sfx.tap()
    view.current?.walk(walk.walkTo(walk.nearest()!))
    const gates = walk.gates(walk.at)
    const useful = gates.filter((x) => walk.useful(x))
    if (gates.length === 1 && useful.length === 1) choose(gates[0])
    else choice(gates)
  }

  tap.current = (cell) => {
    if (g.phase === 'fly') {
      view.current?.land()
      timers.current.forEach(clearTimeout)
      timers.current = []
      return wait(250, play)
    }
    if (g.phase !== 'play' || g.busy || card || stop || cell === -2) return
    const to = cell === -1 ? null : cell
    // Not a gate between two places the player has been, seen from afar: then
    // the tap means the place itself.
    const gates = walk.frontier().filter((x) => x.to === to && (to === null || !walk.visited.has(to) || x.from === walk.at))
    if (gates.length > 0) {
      const near = gates.find((x) => x.from === walk.at) ?? gates.reduce((a, b) => ((walk.way(a.from)?.length ?? 99) <= (walk.way(b.from)?.length ?? 99) ? a : b))
      if (near.edge !== g.gate?.edge) moveTo(near)
      return
    }
    // A place the player has been: go there, when there is a way on from it.
    if (cell >= 0 && cell !== walk.at && walk.visited.has(cell)) {
      const on = walk.gates(cell)
      if (on.length === 0) return
      view.current?.walk(walk.walkTo(cell))
      if (on.length === 1) moveTo(on[0])
      else choice(on)
    }
  }

  function nextSum(gate: Gate): Sum {
    const n = g.asked
    const last = g.last
    const due = [...g.misses.values()].filter((m) => (m.due <= n || gate.to === null) && m.s.item !== last[last.length - 1])
    if (due.length > 0) return due.sort((a, b) => a.due - b.due)[0].s
    const i = g.later.findIndex((x) => x.due <= n && !last.includes(x.s.item))
    if (i >= 0) return g.later.splice(i, 1)[0].s
    let s = picker()
    for (let k = 0; k < 20 && (last.includes(s.item) || g.misses.has(s.item)); k++) s = picker()
    return s
  }

  function submit() {
    const s = g.q
    const gate = g.gate
    if (!s || !gate || g.busy || answer === '') return
    pauseClock()
    const ms = g.spent
    const correct = Number(answer) === s.a * s.t
    g.busy = true
    g.q = null
    g.asked++
    g.streak = correct ? g.streak + 1 : 0
    const p = points(correct, ms, g.streak)
    setScore((x) => x + p)
    setLog((l) => [...l, { s, given: answer, correct }])
    const body = { item: s.item, given: answer, ms, seq: g.asked }
    pending.current = pending.current.then(() => roundId.current).then((id) => insist(() => api.answer(id!, body))).catch(() => {})
    view.current?.sparkle(g.streak >= 5)
    if (correct) right(s, gate, p)
    else wrong(s, gate)
  }

  function right(s: Sum, gate: Gate, p: number) {
    setGood(p)
    const miss = g.misses.get(s.item)
    if (miss) {
      g.misses.delete(s.item)
      g.later.push({ s, due: g.asked + 7 })
      if (miss.edge !== null && walk.bloom(miss.edge)) view.current?.bloom(miss.edge)
      sfx.magic()
    } else if (g.streak > 0 && g.streak % 5 === 0) sfx.streak()
    else sfx.correct()
    // The castle first wants every sum that was wrong and is not right yet.
    if (gate.to === null && g.misses.size > 0) return wait(NEXT_MS, () => { g.busy = false; choose(gate) })
    const all = walk.allFound
    const what = walk.pass(gate)
    view.current?.open(gate, what)
    if (what.pal !== undefined) {
      setFound(walk.found.length)
      wait(250, sfx.found)
      if (!all && walk.allFound) {
        view.current?.unlock()
        wait(550, sfx.fanfare)
      }
    }
    if (what.gem !== undefined) {
      setGems(walk.gems.size)
      wait(250, sfx.gem)
    }
    if (walk.finished) return end()
    view.current?.show(walk.frontier(), null, [])
    wait(what.pal !== undefined ? FOUND_MS : NEXT_MS, advance)
  }

  function wrong(s: Sum, gate: Gate) {
    sfx.wrong()
    // A sum has at most one hedge, so every hedge blooms in the end.
    const old = g.misses.get(s.item)
    const shut = (old?.edge ?? null) === null && walk.close(gate)
    view.current?.grow(gate, shut)
    const times = (old?.times ?? 0) + 1
    const edge = shut ? gate.edge : old?.edge ?? null
    if (times > RETURNS) {
      // Enough for now; its hedge opens all the same.
      g.misses.delete(s.item)
      if (edge !== null && walk.bloom(edge)) view.current?.bloom(edge)
    } else g.misses.set(s.item, { s, due: g.asked + 3, times, edge })
    g.cardAt = Date.now()
    setCard({ s, word: comfort(), shut })
  }

  function proceed() {
    if (!card || Date.now() - g.cardAt < CARD_MS) return
    g.padAt = Date.now()
    const { shut } = card
    setCard(null)
    g.busy = false
    sfx.tap()
    if (!shut && g.gate) choose(g.gate)
    else advance()
  }

  function end() {
    enter('end')
    setQ(null)
    view.current?.show([], null, [])
    view.current?.finish()
    wait(250, sfx.fanfare)
    wait(700, () => confetti(120))
    finish(END_MS)
  }

  // Close the round on the server. When that fails the player may try again:
  // the maze is done, and the server can be asked twice.
  function finish(ms: number) {
    setError('')
    const res = pending.current.then(() => roundId.current).then((id) => insist(() => api.finish(id!)))
    res.then(() => api.player(player.id)).then(onPlayer).catch(() => {})
    const pause = new Promise<void>((done) => wait(ms, done))
    Promise.all([res, pause]).then(([r]) => {
      setResult(r)
      enter('done')
      document.documentElement.classList.remove('dh-on')
    }).catch((e) => setError((e as Error).message))
  }

  // ---- keys -----------------------------------------------------------------------

  function key(k: string) {
    if (g.phase !== 'play' || stop) return
    if (card) {
      if (k === 'ok') proceed()
      return
    }
    if (g.busy || !g.q || g.asking) return
    if (k === 'ok') return submit()
    sfx.tap()
    if (k === 'del') setAnswer(answer.slice(0, -1))
    else if (answer.length < 3) setAnswer(answer === '0' ? k : answer + k)
  }
  function arrow(d: Dir) {
    if (!ask || g.busy || Date.now() - g.askAt < 150) return
    const gate = ask.gates.find((x) => x.dir === d)
    if (!gate) return
    g.padAt = Date.now()
    moveTo(gate)
  }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const d = ({ ArrowUp: 'n', ArrowRight: 'e', ArrowDown: 's', ArrowLeft: 'w' } as Record<string, Dir>)[e.key]
      if (stop || g.phase === 'done') return
      if (d) {
        e.preventDefault()
        arrow(d)
      } else if (/^[0-9]$/.test(e.key)) key(e.key)
      else if (e.key === 'Backspace') {
        if (ask?.back) back()
        else key('del')
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (g.phase === 'fly') tap.current(-2)
        else key('ok')
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  // ---- the page --------------------------------------------------------------------

  const leave = () => go(home(player))
  if (error) return <Oops player={player} text={error} again={walk.finished ? () => finish(0) : undefined} />
  if (phase === 'done' && result) {
    const then = worldOfLevel(level + 1)
    return (
      <Result player={player} mode="doolhof" result={result} log={log} again={next} back={leave} onPlayer={onPlayer}
        maze={{
          title: `Doolhof ${level} klaar!`,
          head: (
            <div className="dh-saved" style={skyOf(world)}>
              <Trio pics={pics} world={world} color={color} size={72} />
              <span>Je hebt de drie {world.pals} gered!{gems > 0 ? ` En ${gems} ${gems === 1 ? 'edelsteen' : 'edelstenen'} gevonden.` : ''}</span>
            </div>
          ),
          next: (go) => (
            <button className="dh-go" style={skyOf(then)} onClick={go}>
              <Trio pics={pics} world={then} color={colorOfLevel(level + 1)} size={48} hidden />
              <b>Volgend doolhof</b>
              <span>{then.title}</span>
            </button>
          ),
        }} />
    )
  }
  const dirs = ask?.gates.map((x) => x.dir) ?? []
  return (
    <div className="dh">
      <header className="dh-bar">
        <button className="icon-btn" title="Terug" onClick={() => { if (phase !== 'end') (g.asked > 0 ? setStop(true) : leave()) }}>
          <svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="dh-found">{[0, 1, 2].map((i) => <Pal key={i} pics={pics} world={world} color={color} size={36} hidden={i >= found} />)}</span>
        <span className="dh-count"><Gem color={world.gate} /> {gems}</span>
        <span className="dh-count"><StarIcon size={20} /> <span key={score} className="pulse">{score}</span></span>
        <SoundButton />
      </header>
      <div className="dh-scene" ref={host} style={skyOf(world)} />
      {(phase === 'load' || phase === 'fly') && (
        <div className="dh-hello">
          {phase === 'load' ? <Avatar k={player.avatar} size={90} /> : (
            <>
              <b>Doolhof {level}</b>
              <span>{world.title}</span>
            </>
          )}
        </div>
      )}
      <div className="dh-play">
        <div className={`dh-line ${good ? 'good' : ''}`}>
          {phase === 'end' ? <b>Gelukt!</b> : ask ? <b>{ask.back ? 'Verder of terug?' : 'Welke kant op?'}</b> : q ? (
            <>
              <span>{q.a} <i>×</i> {q.t} <i>=</i></span>
              <span className={`dh-answer ${answer ? '' : 'empty'}`}>{answer || <span className="caret" />}</span>
              {good > 0 && <span className="dh-points">+{good}</span>}
            </>
          ) : phase === 'fly' ? <b>Zoek de drie {world.pals}!</b> : null}
        </div>
        {ask ? (
          <div className="dh-arrows">
            {(['n', 'w', 'e', 's'] as Dir[]).map((d) => dirs.includes(d) && (
              <button key={d} className={`dh-arrow ${d}`} style={{ ['--c' as string]: world.gate }} onClick={() => arrow(d)} aria-label={{ n: 'Omhoog', w: 'Links', e: 'Rechts', s: 'Omlaag' }[d]}>
                <svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v9H9v-9H4z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
              </button>
            ))}
            {ask.back && (
              <button className="dh-arrow back" onClick={() => { if (Date.now() - g.askAt >= 150) back() }} aria-label="Terug">
                <svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5M4 10h9a6 6 0 0 1 0 12h-3" transform="translate(0 -1.500)" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            )}
          </div>
        ) : <NumPad onKey={(k) => { if (Date.now() - g.padAt >= 250) key(k) }} />}
      </div>
      {card && (
        <div className="dh-card" onClick={proceed}>
          <div className="dh-card-box">
            <div className="dh-card-word">{card.word}</div>
            <div className="dh-card-sum">{card.s.a} × {card.s.t} = <b>{card.s.a * card.s.t}</b></div>
            <div className="dots-caption">{card.s.a} {card.s.a === 1 ? 'groepje' : 'groepjes'} van {card.s.t}</div>
            <DotGroups a={card.s.a} t={card.s.t} />
            <div className="dh-card-hint">
              {card.shut ? <><Bud /> <span>De heg groeit dicht. Doe je deze som straks goed, dan gaat hij bloeien!</span></> : <span>Deze som komt straks nog een keer terug.</span>}
            </div>
            <span className="big-btn purple">Verder</span>
          </div>
        </div>
      )}
      {stop && (player.role === 'ouder' || g.asked > 0) && <StopModal back={leave} resume={() => setStop(false)} />}
    </div>
  )
}

// seen resolves when the box has a size: a new page is first made out of
// sight (Pages in App.tsx).
function seen(box: HTMLElement, gone: () => boolean): Promise<void> {
  return new Promise((done) => {
    const o = new ResizeObserver(() => {
      if (box.clientWidth === 0 && !gone()) return
      o.disconnect()
      done()
    })
    o.observe(box)
  })
}

function Gem({ color }: { color: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 3h10l5 6-10 12L2 9z" fill={color} stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" /><path d="M2 9h20M9 9l3 11 3-11-3-6z" fill="rgba(255,255,255,.4)" stroke="#fff" strokeWidth="1" strokeLinejoin="round" /></svg>
}

function Bud() {
  return <svg viewBox="0 0 40 40" width="40" height="40"><path d="M20 38V22" stroke="#4c9a3a" strokeWidth="4" strokeLinecap="round" /><path d="M20 32c-7 0-10-4-11-8 6 0 10 3 11 8zM20 32c7 0 10-4 11-8-6 0-10 3-11 8z" fill="#6fc05a" /><path d="M20 4c6 5 8 10 6 15-1 3-3 5-6 5s-5-2-6-5c-2-5 0-10 6-15z" fill="#ff4f9a" /><path d="M20 4c2 6 2 13 0 20" stroke="#ff9ac8" strokeWidth="2" fill="none" /></svg>
}
