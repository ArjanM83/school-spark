// Types and calls of the Go API (internal/api).

export type Prefs = {
  tafels?: { tables?: number[] }
}

export type Player = {
  id: number
  name: string
  role: 'kind' | 'ouder'
  locked: boolean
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

export type Stat = { answers: number; correct: number; accuracy: number; median_ms: number }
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

// The token of an opened pin profile. Kept in sessionStorage, so a reload
// keeps it (Safari on the iPhone reloads the page now and then, also as a
// home screen app); it is gone when the tab or app is closed, and going back
// to the player list forgets it. The server forgets tokens after 12 hours
// and on a restart: then a request answers "pincode nodig" and the GUI asks
// for the pin again (event 'auth-lost').
type Token = { player: number; token: string; expires: number }
const TOKEN_KEY = 'school-spark-token'
const TOKEN_TTL = 12 * 60 * 60 * 1000
function loadToken(): Token | null {
  try {
    const t = JSON.parse(sessionStorage.getItem(TOKEN_KEY) || 'null') as Token | null
    return t && t.expires > Date.now() ? t : null
  } catch {
    return null
  }
}
function saveToken(t: Token | null) {
  try {
    if (t) sessionStorage.setItem(TOKEN_KEY, JSON.stringify(t))
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // private mode without storage: the token stays in memory only
  }
}
let token: Token | null = loadToken()
export const auth = {
  get: () => token,
  has: (playerId: number) => token?.player === playerId && token.expires > Date.now(),
  set: (player: number, t: string) => { token = { player, token: t, expires: Date.now() + TOKEN_TTL }; saveToken(token) },
  clear: () => { token = null; saveToken(null) },
}

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  if (token) headers['X-Token'] = token.token
  const res = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = (data as { error?: string }).error || `HTTP ${res.status}`
    if (res.status === 403 && msg === 'pincode nodig' && token) {
      auth.clear()
      window.dispatchEvent(new Event('auth-lost'))
    }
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
  createPlayer: (p: { name: string; groep: number; avatar?: string; role?: string; pin?: string }) => call<Player>('POST', 'api/players', p).then(remember),
  updatePlayer: (id: number, p: { name: string; groep: number; avatar: string; pin?: string }) => call<Player>('PUT', `api/players/${id}`, p).then(remember),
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
  answer: (roundId: number, a: { item: string; given: string; ms: number }) => call<AnswerResult>('POST', `api/rounds/${roundId}/answers`, a),
  finish: (roundId: number) => call<FinishResult>('POST', `api/rounds/${roundId}/finish`),
  scoreboard: (exercise: string) => call<Scoreboard>('GET', `api/scoreboard?exercise=${exercise}`),
}

// points mirrors game.Points in Go; only used when the server cannot be reached.
export function points(correct: boolean, ms: number, streak: number): number {
  if (!correct) return 0
  let p = 10
  if (ms <= 2500) p += 5
  else if (ms <= 4500) p += 3
  else if (ms <= 8000) p += 1
  if (streak >= 3) p += Math.min(streak, 10)
  return p
}

// Formatting of answer times: "2,3 s".
export function secs(ms: number, digits = 1): string {
  return `${(ms / 1000).toFixed(digits).replace('.', ',')} s`
}
