// Types and calls of the Go API (internal/api).

export type Prefs = {
  tafels?: { tables?: number[] }
}

export type Player = {
  id: number
  name: string
  role: 'kind' | 'ouder'
  locked: boolean
  pin_always: boolean // asks for the pin every time, not once per device
  groep: number
  avatar: string
  prefs: Prefs
  created: string
  stars: number
  unicorns: string[]
  rounds: number
}

export type UnicornDef = {
  key: string
  name: string
  need: number
  body: string
  snout: string
  mane: string[]
  horn: string
  accessory: string
  wings: boolean
  special?: boolean
  aura?: string
  sparkle?: boolean
  rainbow?: boolean
}

export type Catalog = { unicorns: UnicornDef[]; modes: Record<string, string> }

export type Level = 'nieuw' | 'lastig' | 'oefenen' | 'goed' | 'super'

export type Cell = {
  item: string
  attempts: number
  correct: number
  recent: boolean[]
  avg_ms: number
  recent_ms: number // median time of the latest (up to 5) right answers, 0 if never right
  level: Level
  last?: string
}

export type Round = {
  id: number
  player_id: number
  player_name?: string
  subject: string
  exercise: string
  mode: string
  settings: unknown
  started: string
  finished: string | null
  score: number
  correct: number
  mistakes: number
  best_streak: number
  stars: number
  duration_ms: number
  avg_ms: number
  passed: boolean | null
}

export type Progress = {
  player: Player
  exercise: string
  cells: Cell[]
  tricky: Cell[]
  answers: number
  correct: number
  days: { day: string; answers: number; correct: number }[]
  best: Record<string, number>
  recent_rounds: Round[]
  levels: Record<string, number>
  toetsen: Record<string, ToetsStand>
  // per diploma mode ("diploma", "sneldiploma") and per table ("3")
  diplomas: Record<string, Record<string, DiplomaStand>>
  // per story (of the modes "heks", "elf" and "eenhoorn") that the player finished
  stories: Record<string, StoryStand>
  mazes?: number // how many mazes of the Doolhof the player finished
  // the tables the player may not practise yet ("6"), each with the key of
  // the test that opens it; empty for a parent
  locked_tables?: Record<string, string>
}

export type StoryStand = { finished: number; best_stars: number; best_score: number }

// locked: a child first earns the sneldiploma of every table of the test (have of need).
export type ToetsStand = { attempts: number; best_correct: number; best_avg_ms: number; passed_at: string; locked: boolean; have: number; need: number }

// practise_left: after a few attempts in a row the child first practises: this many right
// answers to sums of the table in a game before the next attempt (0: open).
export type DiplomaStand = { attempts: number; best_correct: number; passed_at: string; practise_left?: number }

// A diploma of one table: "diploma" (no time limit: limit_ms 0) and "sneldiploma".
// tries, practise: after tries attempts in a row that were not passed, practise right answers
// to sums of the table in a game open the diploma again (tries 0: no such rule).
export type DiplomaKind = { key: string; title: string; count: number; limit_ms: number; max_mistakes: number; tries: number; practise: number }
export type DiplomaInfo = { kinds: DiplomaKind[]; path: number[] }

export type AnswerResult = { correct: boolean; expected: string; points: number; streak: number; score: number }

export type FinishResult = {
  round: Round
  prev_best: number
  record: boolean
  total_stars: number
  new_unicorns: string[]
  next_unicorn: { key: string; need: number } | null
  // a diploma that was not passed: practise first (DiplomaStand.practise_left)
  practise_left?: number
}

export type PlayerTotals = Player & { answers: number; correct: number; days: number }

export type Scoreboard = { modes: Record<string, Round[]>; players: PlayerTotals[] }

export type ToetsSettings = { table?: number; sums: string[]; limit_ms: number; max_mistakes: number }

export type Prize = { title: string; has_image: boolean; updated: string }

export type ToetsInfo = {
  key: string
  title: string
  groep: number
  tables: number[]
  focus: number[] | null
  extra: number
  limit_ms: number
  max_mistakes: number
  count: number
  need: number[]
  prize: Prize
}

export type AnswerRow = { round_id: number; item: string; given: string; correct: boolean; ms: number; points: number; at: string }

export type LivePlayer = {
  player: Player
  online: boolean
  view: string
  detail: string
  seen: string
  last_activity: string
  round: Round | null
  answers: AnswerRow[]
}

// timed: the right answers with a time, the ones behind median_ms (a sum in
// the Doolhof has none).
export type Stat = { answers: number; correct: number; accuracy: number; median_ms: number; timed: number }
// Toetsklaar: how many sums of the child's test it knows at test level
// (last three answers right, median within the limit), see insights.go.
// A bijna sum (right, but within near_ms) counts as half in the score.
export type Toetsklaar = { toets: string; title: string; total: number; limit_ms: number; near_ms: number; ready: number; near: number }
export const klaarScore = (k: { ready: number; near: number }, total: number) => (total ? (k.ready + k.near / 2) / total : 0)
export type TablePart = Stat & { table: number }
// A practice day, or in weekly a week (day is then the Monday).
export type DayStat = Stat & { day: string; week?: number; days?: number; rounds: number; minutes: number; between: number; tables: TablePart[]; ready: number; near: number }
export type TableStat = Stat & { table: number; early: Stat; late: Stat; levels: Record<string, number> }
export type ItemStat = Stat & { item: string; level: Level; recent: boolean[] | null; recent_ms: number }

export type Insights = {
  player: Player
  total: Stat
  days: number
  rounds: number
  minutes: number
  between: number
  first: string
  last: string
  last7: Stat
  prev7: Stat
  daily: DayStat[]
  weekly: DayStat[]
  toetsklaar: Toetsklaar
  tables: TableStat[]
  items: ItemStat[]
  slow: ItemStat[]
  missed: ItemStat[]
  toetsen: Round[]
  recent_rounds: Round[]
}

// The tokens of the pin profiles opened on this device, by player id. Kept
// in localStorage, so a profile stays open on this device: on the start
// page, after closing the app and after a restart of the server. It closes
// when it is locked here (auth.lock), when its pin is changed elsewhere, or
// after a year without use; then a request answers "pincode nodig", the GUI
// keeps only the tokens the server still knows (api/auth) and asks for the
// pin again (event 'auth-lost').
//
// A profile with pin_always (on a phone that is shared) asks every time: its
// token is in memory only (brief), and the profile is locked again as soon as
// it is left (auth.leave): on the start page, and when the app was out of
// view for AWAY_MS.
const TOKENS_KEY = 'school-spark-tokens'
function loadTokens(): Record<string, string> {
  try {
    const t = JSON.parse(localStorage.getItem(TOKENS_KEY) || '{}')
    return t && typeof t === 'object' ? (t as Record<string, string>) : {}
  } catch {
    return {}
  }
}
let tokens = loadTokens()
function saveTokens() {
  try {
    localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens))
  } catch {
    // private mode without storage: the tokens stay in memory only
  }
}
let brief: Record<string, string> = {}
const without = (all: Record<string, string>, id: number) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== String(id)))
const allTokens = () => [...Object.entries(tokens), ...Object.entries(brief)]
const tokenHeader = () => allTokens().map(([, t]) => t).join(',')
const endSession = (id: number | string, t: string) =>
  fetch(`api/players/${id}/lock`, { method: 'POST', headers: { 'X-Token': t }, keepalive: true }).then(() => {}, () => {})
export const AWAY_MS = 60_000
export const auth = {
  has: (p: Player) => !!(p.pin_always ? brief : tokens)[p.id],
  set: (p: Player, t: string) => {
    tokens = without(tokens, p.id)
    brief = without(brief, p.id)
    if (p.pin_always) brief[p.id] = t
    else tokens[p.id] = t
    saveTokens()
  },
  // The profile itself changed pin_always: it stays open, its token moves.
  moved: (p: Player) => {
    const t = brief[p.id] ?? tokens[p.id]
    if (t) auth.set(p, t)
  },
  // Lock the profiles that ask for their pin every time; true if there was one.
  leave: () => {
    const open = Object.entries(brief)
    brief = {}
    open.forEach(([id, t]) => endSession(id, t))
    return open.length > 0
  },
  // Lock a profile again on this device.
  lock: async (playerId: number) => {
    const t = brief[playerId] ?? tokens[playerId]
    if (!t) return
    await endSession(playerId, t)
    tokens = without(tokens, playerId)
    brief = without(brief, playerId)
    saveTokens()
  },
}

// A token no longer holds: keep the ones the server still knows.
async function pruneTokens() {
  const all = allTokens()
  try {
    const res = await fetch('api/auth', { headers: { 'X-Token': all.map(([, t]) => t).join(',') } })
    const data = (await res.json()) as { players: number[] }
    const good = new Set(all.filter(([id], i) => data.players[i] === Number(id)).map(([, t]) => t))
    const keep = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).filter(([, t]) => good.has(t)))
    tokens = keep(tokens)
    brief = keep(brief)
  } catch {
    tokens = {}
    brief = {}
  }
  saveTokens()
  window.dispatchEvent(new Event('auth-lost'))
}

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  if (allTokens().length) headers['X-Token'] = tokenHeader()
  const res = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = (data as { error?: string }).error || `HTTP ${res.status}`
    if (res.status === 403 && msg === 'pincode nodig' && allTokens().length) await pruneTokens()
    throw new Error(msg)
  }
  return data as T
}

// The players the app has seen, by id: the start page reads them all, so a
// player's pages open at once instead of asking for the player again.
// Whoever changes a player (a round, the stable, the tables) puts the new
// one here with remember.
const known = new Map<number, Player>()
export const knownPlayer = (id: number) => known.get(id)
export function remember(p: Player): Player {
  known.set(p.id, p)
  return p
}

export const api = {
  session: () => call<{ title: string; version: string; version_date: string }>('GET', 'api/session'),
  catalog: () => call<Catalog>('GET', 'api/catalog'),
  players: () => call<Player[]>('GET', 'api/players').then((list) => {
    known.clear()
    list.forEach(remember)
    return list
  }),
  player: (id: number) => call<Player>('GET', `api/players/${id}`).then(remember),
  createPlayer: (p: { name: string; groep: number; avatar?: string; role?: string; pin?: string; pin_always?: boolean }) => call<Player>('POST', 'api/players', p).then(remember),
  updatePlayer: (id: number, p: { name: string; groep: number; avatar: string; pin?: string; pin_always?: boolean }) => call<Player>('PUT', `api/players/${id}`, p).then(remember),
  unlock: (id: number, pin: string) => call<{ token: string }>('POST', `api/players/${id}/unlock`, { pin }),
  presence: (id: number, p: { view: string; detail: string; round_id: number }) => call<{ ok: boolean }>('PUT', `api/players/${id}/presence`, p),
  toetsen: () => call<ToetsInfo[]>('GET', 'api/toetsen'),
  diplomas: () => call<DiplomaInfo>('GET', 'api/diplomas'),
  prizeUrl: (key: string, updated: string) => `api/toetsen/${key}/prize?v=${encodeURIComponent(updated)}`,
  live: () => call<LivePlayer[]>('GET', 'api/ouder/live'),
  insights: (id: number) => call<Insights>('GET', `api/ouder/players/${id}/insights?exercise=tafels`),
  // the time per sum is fixed; a parent sets the mistakes allowed only
  setToets: (key: string, max_mistakes: number) => call<{ ok: boolean }>('PUT', `api/ouder/toetsen/${key}`, { max_mistakes }),
  setPrize: (key: string, form: FormData) => call<{ ok: boolean }>('PUT', `api/ouder/toetsen/${key}/prize`, form),
  deletePrize: (key: string) => call<{ ok: boolean }>('DELETE', `api/ouder/toetsen/${key}/prize`),
  setPrefs: (id: number, prefs: Prefs) => call<{ ok: boolean }>('PUT', `api/players/${id}/prefs`, prefs),
  deletePlayer: (id: number) => call<{ ok: boolean }>('DELETE', `api/players/${id}`).then((r) => (known.delete(id), r)),
  progress: (id: number, exercise: string) => call<Progress>('GET', `api/players/${id}/progress?exercise=${exercise}`),
  startRound: (r: { player_id: number; exercise: string; mode: string; settings: unknown }) => call<Round>('POST', 'api/rounds', r),
  answer: (roundId: number, a: { item: string; given: string; ms: number; seq?: number }) => call<AnswerResult>('POST', `api/rounds/${roundId}/answers`, a),
  finish: (roundId: number) => call<FinishResult>('POST', `api/rounds/${roundId}/finish`),
  scoreboard: (exercise: string) => call<Scoreboard>('GET', `api/scoreboard?exercise=${exercise}`),
}

// insist tries a call again when the network fails (not when the server says
// no): a phone drops a request when the player looks at another app. An
// answer that is sent like this has its number in the round (seq), so the
// server never stores it twice.
export async function insist<T>(f: () => Promise<T>): Promise<T> {
  for (const ms of [500, 1500, 3000]) {
    try {
      return await f()
    } catch (e) {
      if (!(e instanceof TypeError)) throw e
      await new Promise((r) => window.setTimeout(r, ms))
    }
  }
  return f()
}

// points mirrors game.Points in Go; only used when the server cannot be reached.
export function points(correct: boolean, ms: number, streak: number): number {
  if (!correct) return 0
  let p = 10
  if (ms <= 0) p += 0 // no time, no speed bonus
  else if (ms <= 2500) p += 5
  else if (ms <= 4500) p += 3
  else if (ms <= 8000) p += 1
  if (streak >= 3) p += Math.min(streak, 10)
  return p
}

// Formatting of answer times: "2,3 s".
export function secs(ms: number, digits = 1): string {
  if (!ms) return '-' // no time
  return `${(ms / 1000).toFixed(digits).replace('.', ',')} s`
}
