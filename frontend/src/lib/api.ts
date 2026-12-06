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
}

export type ToetsStand = { attempts: number; best_correct: number; best_avg_ms: number; passed_at: string }

export type AnswerResult = { correct: boolean; expected: string; points: number; streak: number; score: number }

export type FinishResult = {
  round: Round
  prev_best: number
  record: boolean
  total_stars: number
  new_unicorns: string[]
  next_unicorn: { key: string; need: number } | null
}

export type PlayerTotals = Player & { answers: number; correct: number; days: number }

export type Scoreboard = { modes: Record<string, Round[]>; players: PlayerTotals[] }

export type ToetsSettings = { sums: string[]; limit_ms: number; max_mistakes: number }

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
export type DayStat = Stat & { day: string; rounds: number; minutes: number }
export type TableStat = Stat & { table: number; early: Stat; late: Stat; levels: Record<string, number> }
export type ItemStat = Stat & { item: string; level: Level; recent: boolean[] | null; recent_ms: number }

export type Insights = {
  player: Player
  total: Stat
  days: number
  rounds: number
  minutes: number
  first: string
  last: string
  last7: Stat
  prev7: Stat
  daily: DayStat[]
  tables: TableStat[]
  items: ItemStat[]
  slow: ItemStat[]
  missed: ItemStat[]
  toetsen: Round[]
  recent_rounds: Round[]
}

// The token of an opened pin profile. Kept in memory only: a reload or
// going back to the player list asks for the pin again.
let token: { player: number; token: string } | null = null
export const auth = {
  get: () => token,
  has: (playerId: number) => token?.player === playerId,
  set: (player: number, t: string) => { token = { player, token: t } },
  clear: () => { token = null },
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
  if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`)
  return data as T
}

export const api = {
  session: () => call<{ title: string; version: string; version_date: string }>('GET', 'api/session'),
  catalog: () => call<Catalog>('GET', 'api/catalog'),
  players: () => call<Player[]>('GET', 'api/players'),
  player: (id: number) => call<Player>('GET', `api/players/${id}`),
  createPlayer: (p: { name: string; groep: number; avatar?: string; role?: string; pin?: string }) => call<Player>('POST', 'api/players', p),
  updatePlayer: (id: number, p: { name: string; groep: number; avatar: string; pin?: string }) => call<Player>('PUT', `api/players/${id}`, p),
  unlock: (id: number, pin: string) => call<{ token: string }>('POST', `api/players/${id}/unlock`, { pin }),
  presence: (id: number, p: { view: string; detail: string; round_id: number }) => call<{ ok: boolean }>('PUT', `api/players/${id}/presence`, p),
  toetsen: () => call<ToetsInfo[]>('GET', 'api/toetsen'),
  prizeUrl: (key: string, updated: string) => `api/toetsen/${key}/prize?v=${encodeURIComponent(updated)}`,
  live: () => call<LivePlayer[]>('GET', 'api/ouder/live'),
  insights: (id: number) => call<Insights>('GET', `api/ouder/players/${id}/insights?exercise=tafels`),
  setToets: (key: string, limit_ms: number, max_mistakes: number) => call<{ ok: boolean }>('PUT', `api/ouder/toetsen/${key}`, { limit_ms, max_mistakes }),
  setPrize: (key: string, form: FormData) => call<{ ok: boolean }>('PUT', `api/ouder/toetsen/${key}/prize`, form),
  deletePrize: (key: string) => call<{ ok: boolean }>('DELETE', `api/ouder/toetsen/${key}/prize`),
  setPrefs: (id: number, prefs: Prefs) => call<{ ok: boolean }>('PUT', `api/players/${id}/prefs`, prefs),
  deletePlayer: (id: number) => call<{ ok: boolean }>('DELETE', `api/players/${id}`),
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
