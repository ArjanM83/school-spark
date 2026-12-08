// The parent profile's overview: what the children do right now (live),
// and per child how it goes: how much, how well, how fast, per table and
// per sum, the tests and diplomas, and the settings of the tests, their
// prizes and the diplomas.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Avatar, Loading, StarCount, TopBar, formatDate } from '../components/common'
import { Clock, Gift } from '../components/Icons'
import { parseItem } from '../exercises/tafels/questions'
import { api, secs, type DiplomaKind, type Insights, type ItemStat, type LivePlayer, type Player, type Round, type Stat, type ToetsInfo } from '../lib/api'
import { go } from '../lib/router'

const MODE_NAMES: Record<string, string> = {
  reis: 'Regenboogreis', jacht: 'Sterrenjacht', lastig: 'Lastige sommen', toets4: 'Toets groep 4', toets5: 'Toets groep 5',
  diploma: 'Tafeldiploma', sneldiploma: 'Sneldiploma',
}
const isDiploma = (r: Round) => r.mode === 'diploma' || r.mode === 'sneldiploma'
const tableOf = (r: Round) => (r.settings as { table?: number })?.table ?? 0
// The name of a round; a diploma with its table.
const roundName = (r: Round) => (MODE_NAMES[r.mode] ?? r.mode) + (isDiploma(r) && tableOf(r) ? ` tafel ${tableOf(r)}` : '')
const LEVEL_NAMES: Record<string, string> = { super: 'Super', goed: 'Goed', oefenen: 'Oefenen', lastig: 'Lastig', nieuw: 'Nieuw' }

const pct = (x: number) => `${Math.round(x * 100)}%`
const time = (s: string) => s.slice(11, 16)
const dayLabel = (d: string) => new Date(d + 'T12:00').toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })

export function Ouder({ player }: { player: Player }) {
  const [live, setLive] = useState<LivePlayer[] | null>(null)
  const [kid, setKid] = useState<number | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    const load = () =>
      api.live().then((l) => {
        if (!alive) return
        setLive(l)
        setError('')
        setKid((k) => k ?? l[0]?.player.id ?? null)
      }).catch((e) => alive && setError((e as Error).message))
    load()
    const iv = window.setInterval(() => !document.hidden && load(), 2000)
    return () => {
      alive = false
      clearInterval(iv)
    }
  }, [])
  return (
    <div className="page ouder">
      <TopBar back={() => go(`p/${player.id}`)} title="Hoe gaat het?" />
      {error && <div className="card error">{error}</div>}
      {!live ? <Loading /> : (
        <>
          <section className="live-list">
            {live.length === 0 && <div className="card muted">Er zijn nog geen kinderen.</div>}
            {live.map((l) => <LiveCard key={l.player.id} l={l} />)}
          </section>
          {live.length > 1 && (
            <div className="tabs">
              {live.map((l) => (
                <button key={l.player.id} className={`tab ${kid === l.player.id ? 'on' : ''}`} onClick={() => setKid(l.player.id)}>{l.player.name}</button>
              ))}
            </div>
          )}
          {kid && <KidInsights id={kid} live={live.find((l) => l.player.id === kid)} />}
          <ToetsSettingsCard />
        </>
      )}
    </div>
  )
}

// ---- live -------------------------------------------------------------------

function LiveCard({ l }: { l: LivePlayer }) {
  const r = l.round
  const playing = l.online && r && !r.finished
  const ans = l.answers
  const right = ans.filter((a) => a.correct).length
  const wrongN = ans.length - right
  const okMs = ans.filter((a) => a.correct).map((a) => a.ms)
  const avg = okMs.length ? okMs.reduce((x, y) => x + y, 0) / okMs.length : 0
  const toets = r && (r.mode.startsWith('toets') || isDiploma(r))
  const total = toets ? ((r.settings as { sums?: string[] })?.sums?.length ?? 0) : 0
  return (
    <div className={`card live-card ${l.online ? 'online' : ''}`}>
      <div className="lc-head">
        <Avatar k={l.player.avatar} size={64} />
        <div className="lc-who">
          <div className="lc-name">{l.player.name} <StarCount n={l.player.stars} /></div>
          <div className="lc-status">
            <span className={`live-dot ${l.online ? 'on' : ''}`} />
            {l.online ? (
              <span><b>{l.view}</b>{l.detail && <> · nu: <b className="lc-q">{l.detail}</b></>}</span>
            ) : (
              <span className="muted">Niet actief{l.last_activity && ` · laatst geoefend ${formatDate(l.last_activity)} om ${time(l.last_activity)}`}</span>
            )}
          </div>
        </div>
      </div>
      {r && (playing || l.online) && (
        <div className="lc-round">
          <div className="lc-round-head">
            <b>{roundName(r)}</b>
            <span className="muted">{r.finished ? `klaar om ${time(r.finished)}` : `gestart om ${time(r.started)}`}</span>
          </div>
          <div className="lc-stats">
            <span className="stat good">✓ {right}</span>
            <span className="stat bad">✗ {wrongN}</span>
            {avg > 0 && <span className="stat"><Clock size={18} /> {secs(avg)} gem.</span>}
            {toets && total > 0 && <span className="stat">{ans.length} / {total}</span>}
            {r.passed !== null && <span className={`stat ${r.passed ? 'good' : 'bad'}`}>{r.passed ? 'Gehaald!' : 'Niet gehaald'}</span>}
          </div>
          <div className="lc-answers">
            {ans.slice(-14).reverse().map((a, i) => {
              const s = parseItem(a.item)
              return (
                <span key={ans.length - i} className={`ans-chip ${a.correct ? 'good' : 'bad'}`} title={a.at}>
                  {s.a}×{s.t}={a.correct ? s.a * s.t : <><s>{a.given || '?'}</s> {s.a * s.t}</>} <small>{secs(a.ms)}</small>
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ---- insights ---------------------------------------------------------------

function KidInsights({ id, live }: { id: number; live?: LivePlayer }) {
  const [ins, setIns] = useState<Insights | null>(null)
  const answers = live?.answers.length ?? 0
  const roundId = live?.round?.id ?? 0
  useEffect(() => {
    api.insights(id).then(setIns).catch(() => {})
  }, [id, answers, roundId])
  if (!ins) return <Loading />
  if (ins.total.answers === 0) return <div className="card muted">{ins.player.name} heeft nog niet geoefend.</div>
  const t = ins.total
  const toetsOnly = ins.toetsen.filter((r) => !isDiploma(r))
  return (
    <>
      <h2 className="section-title">{ins.player.name}: hoe gaat het?</h2>
      <div className="tiles">
        <Tile label="Geoefend" value={`${ins.days} ${ins.days === 1 ? 'dag' : 'dagen'}`} sub={`${t.answers} sommen in ${ins.rounds} rondes, ${Math.round(ins.minutes)} min`} />
        <Tile label="Goed" value={pct(t.accuracy)} sub={trend(ins.last7, ins.prev7, 'accuracy')} />
        <Tile label="Snelheid" value={secs(t.median_ms)} sub={trend(ins.last7, ins.prev7, 'speed')} hint="mediaan van de goede antwoorden" />
        <Tile label="Diploma's" value={`${diplomaCount(ins.toetsen, 'sneldiploma')} snel`} sub={`${diplomaCount(ins.toetsen, 'diploma')} tafeldiploma's (van de 10 tafels)`} />
        <Tile label="Tafeltoetsen" value={toetsValue(toetsOnly)} sub={toetsOnly.length ? `${toetsOnly.length} keer gedaan` : 'nog niet gedaan'} />
      </div>

      <div className="chart-row">
        <ChartCard title="Sommen per dag">
          <Chart days={ins.daily} value={(d) => d.answers} fmt={(v) => `${v} sommen`} kind="bar" />
        </ChartCard>
        <ChartCard title="Percentage goed per dag">
          <Chart days={ins.daily} value={(d) => d.accuracy * 100} fmt={(v) => `${Math.round(v)}% goed`} kind="line" max={100} />
        </ChartCard>
        <ChartCard title="Antwoordtijd per dag" note="mediaan van de goede antwoorden; lager is sneller">
          <Chart days={ins.daily} value={(d) => d.median_ms / 1000} fmt={(v) => `${v.toFixed(1).replace('.', ',')} s`} kind="line" />
        </ChartCard>
      </div>

      <div className="card">
        <h3 className="side-title">Per tafel</h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Tafel</th><th>Sommen</th><th>Goed</th><th>Tijd</th><th>Eerst → nu</th><th>Kent</th></tr>
            </thead>
            <tbody>
              {ins.tables.map((tb) => (
                <tr key={tb.table}>
                  <td><b>{tb.table}</b></td>
                  <td>{tb.answers}</td>
                  <td>{pct(tb.accuracy)}</td>
                  <td>{secs(tb.median_ms)}</td>
                  <td>{tb.early.answers ? <>{secs(tb.early.median_ms)} → {secs(tb.late.median_ms)} {arrow(tb.early.median_ms, tb.late.median_ms)}</> : <span className="muted">te weinig</span>}</td>
                  <td>{(tb.levels.super ?? 0) + (tb.levels.goed ?? 0)} / 10</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <TimeMap items={ins.items} />

      <div className="two-col">
        <ItemList title="Langzaamst (laatste keren)" items={ins.slow} show={(i) => secs(i.recent_ms)} empty="Nog te weinig gegevens." />
        <ItemList title="Vaakst fout" items={ins.missed} show={(i) => `${i.answers - i.correct} van ${i.answers} fout`} empty="Nog geen fouten. Knap!" />
      </div>

      {ins.toetsen.length > 0 && <RoundTable title="Toetsen en diploma's" rounds={ins.toetsen} toets />}
      <RoundTable title="Laatste rondes" rounds={ins.recent_rounds} />
    </>
  )
}

// diplomaCount: of how many tables the child has this diploma.
function diplomaCount(rs: Round[], mode: string): number {
  return new Set(rs.filter((r) => r.mode === mode && r.passed).map(tableOf)).size
}

function toetsValue(rs: Round[]): string {
  const passed = rs.filter((r) => r.passed)
  if (passed.length) return [...new Set(passed.map((r) => r.mode.replace('toets', 'groep ')))].join(', ') + ' gehaald'
  if (rs.length) return `beste ${Math.max(...rs.map((r) => r.correct))} goed`
  return '-'
}

function trend(last: Stat, prev: Stat, what: 'accuracy' | 'speed'): string {
  if (!last.answers) return 'deze week nog niet geoefend'
  if (!prev.answers) return what === 'accuracy' ? `deze week ${pct(last.accuracy)}` : `deze week ${secs(last.median_ms)}`
  if (what === 'accuracy') {
    const d = Math.round((last.accuracy - prev.accuracy) * 100)
    return `deze week ${pct(last.accuracy)} (${d >= 0 ? '+' : ''}${d} tegen vorige week)`
  }
  const d = (last.median_ms - prev.median_ms) / 1000
  return `deze week ${secs(last.median_ms)} (${d <= 0 ? '' : '+'}${d.toFixed(1).replace('.', ',')} s tegen vorige week)`
}

function arrow(before: number, after: number) {
  if (!before || !after) return null
  const d = after - before
  if (Math.abs(d) < 150) return <span className="trend flat">≈</span>
  return d < 0 ? <span className="trend up">sneller</span> : <span className="trend down">trager</span>
}

function Tile({ label, value, sub, hint }: { label: string; value: string; sub: string; hint?: string }) {
  return (
    <div className="card tile" title={hint}>
      <div className="tile-label">{label}</div>
      <div className="tile-value">{value}</div>
      <div className="tile-sub">{sub}</div>
    </div>
  )
}

function ChartCard({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="card chart-card">
      <h3 className="side-title">{title}</h3>
      {children}
      {note && <div className="chart-note">{note}</div>}
    </div>
  )
}

type Day = Insights['daily'][number]

// One series per chart (no legend needed; the title names it), thin marks,
// a recessive grid, and a tooltip on hover or tap.
function Chart({ days, value, fmt, kind, max }: { days: Day[]; value: (d: Day) => number; fmt: (v: number) => string; kind: 'bar' | 'line'; max?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const ref = useRef<SVGSVGElement>(null)
  const data = days.slice(-21)
  const W = 320, H = 150, L = 30, R = 8, T = 12, B = 24
  const vals = data.map(value)
  const top = max ?? niceMax(Math.max(1, ...vals))
  const x = (i: number) => (data.length === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (data.length - 1))
  const bw = Math.max(4, Math.min(22, ((W - L - R) / Math.max(1, data.length)) * 0.6))
  const xb = (i: number) => L + ((i + 0.5) * (W - L - R)) / data.length
  const y = (v: number) => T + (1 - v / top) * (H - T - B)
  const px = kind === 'bar' ? xb : x
  const ticks = [0, top / 2, top]
  const pick = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box || !data.length) return
    const sx = ((clientX - box.left) / box.width) * W
    let best = 0
    data.forEach((_, i) => { if (Math.abs(px(i) - sx) < Math.abs(px(best) - sx)) best = i })
    setHover(best)
  }
  return (
    <div className="chart">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="grafiek"
        onMouseMove={(e) => pick(e.clientX)} onMouseLeave={() => setHover(null)} onTouchStart={(e) => pick(e.touches[0].clientX)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="grid" />
            <text x={L - 5} y={y(t) + 4} className="axis" textAnchor="end">{Math.round(t * 10) / 10}</text>
          </g>
        ))}
        {data.map((d, i) => (i === 0 || i === data.length - 1 || data.length <= 7 ? (
          <text key={d.day} x={px(i)} y={H - 6} className="axis" textAnchor={data.length > 1 && i === 0 && kind === 'line' ? 'start' : data.length > 1 && i === data.length - 1 && kind === 'line' ? 'end' : 'middle'}>
            {d.day.slice(8, 10)}-{d.day.slice(5, 7)}
          </text>
        ) : null))}
        {kind === 'bar' ? data.map((d, i) => {
          const h = Math.max(0, y(0) - y(vals[i]))
          return <path key={d.day} className={`bar ${hover === i ? 'on' : ''}`} d={roundedBar(xb(i) - bw / 2, y(0) - h, bw, h)} />
        }) : (
          <>
            <polyline className="line" points={data.map((_, i) => `${x(i)},${y(vals[i])}`).join(' ')} />
            {data.map((d, i) => <circle key={d.day} className={`pt ${hover === i ? 'on' : ''}`} cx={x(i)} cy={y(vals[i])} r={hover === i ? 5 : 4} />)}
          </>
        )}
        {hover !== null && <line className="cross" x1={px(hover)} x2={px(hover)} y1={T} y2={H - B} />}
      </svg>
      {hover !== null && data[hover] && (
        <div className="chart-tip" style={{ left: `${(px(hover) / W) * 100}%` }}>
          <b>{dayLabel(data[hover].day)}</b> {fmt(vals[hover])}
        </div>
      )}
    </div>
  )
}

function niceMax(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p
  return 10 * p
}

function roundedBar(x: number, y: number, w: number, h: number): string {
  if (h <= 0) return ''
  const r = Math.min(4, w / 2, h)
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`
}

// TimeMap: all 100 sums, shaded by the recent answer time (one hue, light
// is fast, dark is slow); a red corner marks recent mistakes.
function TimeMap({ items }: { items: ItemStat[] }) {
  const [sel, setSel] = useState<ItemStat | null>(null)
  const by = new Map(items.map((i) => [i.item, i]))
  const shade = (ms: number) => {
    if (!ms) return 'var(--map-0)'
    if (ms <= 2000) return 'var(--map-1)'
    if (ms <= 3000) return 'var(--map-2)'
    if (ms <= 4000) return 'var(--map-3)'
    if (ms <= 6000) return 'var(--map-4)'
    return 'var(--map-5)'
  }
  return (
    <div className="card">
      <h3 className="side-title">Tijdkaart: hoe snel weet {items.length ? 'ze' : 'je'} elke som?</h3>
      <div className="time-map">
        <div className="tm-corner">×</div>
        {Array.from({ length: 10 }, (_, i) => <div key={i} className="tm-head">{i + 1}</div>)}
        {Array.from({ length: 10 }, (_, ti) => {
          const t = ti + 1
          return [
            <div key={`h${t}`} className="tm-row">{t}</div>,
            ...Array.from({ length: 10 }, (_, ai) => {
              const a = ai + 1
              const it = by.get(`${a}x${t}`)
              const ms = it?.recent_ms ?? 0
              const miss = it && it.recent && it.recent.some((r) => !r)
              return (
                <button key={a} className={`tm-cell ${ms > 4000 ? 'dark' : ''} ${miss ? 'miss' : ''} ${sel?.item === `${a}x${t}` ? 'sel' : ''}`}
                  style={{ background: shade(ms) }} onClick={() => setSel(it ?? null)} title={`${a} × ${t}`}>
                  {ms ? (ms / 1000).toFixed(1).replace('.', ',') : ''}
                </button>
              )
            }),
          ]
        })}
      </div>
      <div className="legend">
        {[['var(--map-1)', 'tot 2 s'], ['var(--map-2)', '2 tot 3 s'], ['var(--map-3)', '3 tot 4 s'], ['var(--map-4)', '4 tot 6 s'], ['var(--map-5)', 'meer dan 6 s'], ['var(--map-0)', 'nog niet goed beantwoord']].map(([c, t]) => (
          <span key={t} className="legend-item"><span className="tm-cell mini" style={{ background: c }} /> {t}</span>
        ))}
        <span className="legend-item"><span className="tm-cell mini miss" style={{ background: 'var(--map-1)' }} /> onlangs nog fout</span>
      </div>
      {sel && (
        <div className="tm-info">
          <b>{parseItem(sel.item).a} × {parseItem(sel.item).t} = {parseItem(sel.item).a * parseItem(sel.item).t}</b>:{' '}
          {sel.answers} keer gevraagd, {sel.correct} keer goed, laatste keren {secs(sel.recent_ms)}, niveau {LEVEL_NAMES[sel.level] ?? sel.level}.
        </div>
      )}
    </div>
  )
}

function ItemList({ title, items, show, empty }: { title: string; items: ItemStat[]; show: (i: ItemStat) => string; empty: string }) {
  return (
    <div className="card">
      <h3 className="side-title">{title}</h3>
      {items.length === 0 ? <p className="muted">{empty}</p> : (
        <div className="item-list">
          {items.map((i) => {
            const s = parseItem(i.item)
            return (
              <div key={i.item} className="il-row">
                <span className={`lvl-chip ${i.level}`}>{s.a} × {s.t} = {s.a * s.t}</span>
                <span>{show(i)}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function RoundTable({ title, rounds, toets }: { title: string; rounds: Round[]; toets?: boolean }) {
  return (
    <div className="card">
      <h3 className="side-title">{title}</h3>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr><th>Wanneer</th><th>Spel</th><th>Goed</th><th>Fout</th><th>Tijd per som</th>{toets ? <th>Uitslag</th> : <th>Punten</th>}<th>Duur</th></tr>
          </thead>
          <tbody>
            {rounds.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.started)} {time(r.started)}</td>
                <td>{roundName(r)}</td>
                <td>{r.correct}</td>
                <td>{r.mistakes}</td>
                <td>{r.avg_ms ? secs(r.avg_ms) : '-'}</td>
                {toets ? <td>{r.passed ? <b className="passed-chip">Gehaald</b> : 'niet gehaald'}</td> : <td>{r.score}</td>}
                <td>{Math.floor(r.duration_ms / 60000)}:{String(Math.round((r.duration_ms % 60000) / 1000)).padStart(2, '0')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ---- test settings and prizes -------------------------------------------------

function ToetsSettingsCard() {
  const [toetsen, setToetsen] = useState<ToetsInfo[] | null>(null)
  const [kinds, setKinds] = useState<DiplomaKind[] | null>(null)
  const reload = () => {
    api.toetsen().then(setToetsen).catch(() => {})
    api.diplomas().then((d) => setKinds(d.kinds)).catch(() => {})
  }
  useEffect(() => { reload() }, [])
  if (!toetsen) return null
  return (
    <>
      <h2 className="section-title">Toetsen en cadeaus</h2>
      <div className="two-col">
        {toetsen.map((t) => <ToetsEditor key={t.key} t={t} saved={reload} />)}
      </div>
      {kinds && (
        <>
          <h2 className="section-title">Diploma's per tafel</h2>
          <div className="card muted">
            Een kind mag een toets pas doen met het sneldiploma van elke tafel van die toets. Per tafel haalt het eerst het
            tafeldiploma en daarna het sneldiploma. Elk diploma is {kinds[0]?.count ?? 20} sommen: elke som van de tafel twee keer.
            Een ouderprofiel kan alles meteen doen.
          </div>
          <div className="two-col">
            {kinds.map((k) => <DiplomaEditor key={k.key} k={k} saved={reload} />)}
          </div>
        </>
      )}
    </>
  )
}

function DiplomaEditor({ k, saved }: { k: DiplomaKind; saved: () => void }) {
  const [limit, setLimit] = useState(String(k.limit_ms / 1000).replace('.', ','))
  const [maxM, setMaxM] = useState(String(k.max_mistakes))
  const [msg, setMsg] = useState('')
  const save = async () => {
    setMsg('')
    try {
      const sec = Number(limit.replace(',', '.'))
      if (isNaN(sec)) throw new Error('vul een getal in bij de seconden')
      await api.setToets(k.key, Math.round(sec * 1000), Number(maxM))
      setMsg('Opgeslagen')
      saved()
    } catch (e) {
      setMsg((e as Error).message)
    }
  }
  return (
    <div className="card toets-editor">
      <h3 className="side-title">{k.title}</h3>
      <div className="muted">{k.key === 'diploma' ? 'De eerste stap van een tafel. Standaard zonder klok (0 seconden = geen klok).' : 'De tweede stap van een tafel, met een ruime tijd per som (0 seconden = geen klok).'}</div>
      <div className="te-row">
        <label className="field small"><span>Seconden per som</span>
          <input inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} /></label>
        <label className="field small"><span>Fouten toegestaan</span>
          <input inputMode="numeric" value={maxM} onChange={(e) => setMaxM(e.target.value.replace(/[^0-9]/g, ''))} /></label>
      </div>
      <div className="form-actions">
        <button className="big-btn pink" onClick={save}>Opslaan</button>
      </div>
      {msg && <div className={msg === 'Opgeslagen' ? 'ok-msg' : 'error'}>{msg}</div>}
    </div>
  )
}

function ToetsEditor({ t, saved }: { t: ToetsInfo; saved: () => void }) {
  const [limit, setLimit] = useState(String(t.limit_ms / 1000).replace('.', ','))
  const [maxM, setMaxM] = useState(String(t.max_mistakes))
  const [title, setTitle] = useState(t.prize.title)
  const [file, setFile] = useState<File | null>(null)
  const [msg, setMsg] = useState('')
  const save = async () => {
    setMsg('')
    try {
      const sec = Number(limit.replace(',', '.'))
      await api.setToets(t.key, Math.round(sec * 1000), Number(maxM))
      const form = new FormData()
      form.append('title', title)
      if (file) form.append('image', file)
      await api.setPrize(t.key, form)
      setFile(null)
      setMsg('Opgeslagen')
      saved()
    } catch (e) {
      setMsg((e as Error).message)
    }
  }
  return (
    <div className="card toets-editor">
      <h3 className="side-title">{t.title}</h3>
      <div className="muted">{t.count} sommen. {t.focus?.length ? `Vooral tafel ${t.focus.join(', ')}.` : `Tafels ${t.tables.join(', ')}.`}</div>
      <div className="te-row">
        <label className="field small"><span>Seconden per som</span>
          <input inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} /></label>
        <label className="field small"><span>Fouten toegestaan</span>
          <input inputMode="numeric" value={maxM} onChange={(e) => setMaxM(e.target.value.replace(/[^0-9]/g, ''))} /></label>
      </div>
      <label className="field small"><span><Gift size={20} /> Cadeau bij het halen</span>
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="bijvoorbeeld: een nieuw boek" /></label>
      <div className="te-prize">
        {t.prize.has_image && <img src={api.prizeUrl(t.key, t.prize.updated)} alt="" />}
        <label className="pill-btn file-btn">
          {t.prize.has_image ? 'Andere foto' : 'Foto kiezen'}
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {file && <span className="muted">{file.name}</span>}
      </div>
      <div className="form-actions">
        <button className="big-btn pink" onClick={save}>Opslaan</button>
        {t.prize.title || t.prize.has_image ? (
          <button className="link-btn danger" onClick={async () => { await api.deletePrize(t.key); setTitle(''); saved() }}>Cadeau weghalen</button>
        ) : null}
      </div>
      {msg && <div className={msg === 'Opgeslagen' ? 'ok-msg' : 'error'}>{msg}</div>}
    </div>
  )
}
