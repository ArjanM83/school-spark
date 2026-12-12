// The parent profile's overview: what the children do right now (live),
// and per child how it goes: how much, how well, how fast, per table and
// per sum, the tests and diplomas, and the settings of the tests, their
// prizes and the diplomas.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Avatar, Loading, StarCount, TopBar, formatDate, useWaiting } from '../components/common'
import { Clock, Gift } from '../components/Icons'
import { storyByKey } from '../exercises/tafels/heks/stories'
import { parseItem } from '../exercises/tafels/questions'
import { api, klaarScore, secs, type DiplomaKind, type Insights, type ItemStat, type LivePlayer, type Player, type DayStat, type Round, type Stat, type ToetsInfo } from '../lib/api'
import { go } from '../lib/router'

const MODE_NAMES: Record<string, string> = {
  reis: 'Regenboogreis', jacht: 'Sterrenjacht', lastig: 'Lastige sommen', heks: 'Heksenbos', toets4: 'Toets groep 4', toets5: 'Toets groep 5',
  diploma: 'Tafeldiploma', sneldiploma: 'Sneldiploma',
}
const isDiploma = (r: Round) => r.mode === 'diploma' || r.mode === 'sneldiploma'
const tableOf = (r: Round) => (r.settings as { table?: number })?.table ?? 0
const storyOf = (r: Round) => (r.mode === 'heks' ? storyByKey((r.settings as { story?: string })?.story) : undefined)
// The name of a round; a diploma with its table, a story with its title.
const roundName = (r: Round) => (MODE_NAMES[r.mode] ?? r.mode) + (isDiploma(r) && tableOf(r) ? ` tafel ${tableOf(r)}` : '') + (storyOf(r) ? `: ${storyOf(r)!.title}` : '')
const LEVEL_NAMES: Record<string, string> = { super: 'Super', goed: 'Goed', oefenen: 'Oefenen', lastig: 'Lastig', nieuw: 'Nieuw' }

const pct = (x: number) => `${Math.round(x * 100)}%`
const time = (s: string) => s.slice(11, 16)
const dayLabel = (d: string) => new Date(d + 'T12:00').toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })

export function Ouder({ player }: { player: Player }) {
  const [live, setLive] = useState<LivePlayer[] | null>(null)
  const [kid, setKid] = useState<number | null>(null)
  const [error, setError] = useState('')
  // The settings wait for the insights above them, so they do not show up
  // first and jump down a moment later.
  const [insReady, setInsReady] = useState(false)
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
          {kid && <KidInsights id={kid} live={live.find((l) => l.player.id === kid)} onReady={() => setInsReady(true)} />}
          <div hidden={!!kid && !insReady}><ToetsSettingsCard /></div>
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

function KidInsights({ id, live, onReady }: { id: number; live?: LivePlayer; onReady: () => void }) {
  const [ins, setIns] = useState<Insights | null>(null)
  const answers = live?.answers.length ?? 0
  const roundId = live?.round?.id ?? 0
  useEffect(() => {
    api.insights(id).then(setIns).catch(() => {}).finally(onReady)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, answers, roundId])
  if (!ins) return <Loading />
  if (ins.total.answers === 0) return <div className="card muted">{ins.player.name} heeft nog niet geoefend.</div>
  const t = ins.total
  const series = seriesFor(ins.player.groep)
  const k = ins.toetsklaar
  const toetsOnly = ins.toetsen.filter((r) => !isDiploma(r))
  return (
    <>
      <h2 className="section-title">{ins.player.name}: hoe gaat het?</h2>
      <div className="tiles">
        <Tile label="Geoefend" value={`${ins.days} ${ins.days === 1 ? 'dag' : 'dagen'}`} sub={`${t.answers} sommen in ${ins.rounds} rondes, ${Math.round(ins.minutes + ins.between)} min in de app`} />
        <Tile label="Toetsklaar" value={pct(klaarScore(k, k.total))} sub={`${k.title.replace('Tafeltoets', 'Toets')}: ${k.ready} klaar (binnen ${secs(k.limit_ms)}) en ${k.near} bijna (binnen ${secs(k.near_ms)}) van de ${k.total} sommen`} hint={KLAAR_UITLEG} />
        <Tile label="Goed" value={pct(t.accuracy)} sub={compare(ins, 'accuracy')} hint="alles bij elkaar; per dag en per tafel in de grafieken" />
        <Tile label="Snelheid" value={secs(t.median_ms)} sub={compare(ins, 'speed')} hint="mediaan van de goede antwoorden" />
        <Tile label="Diploma's" value={`${diplomaCount(ins.toetsen, 'sneldiploma')} snel`} sub={`${diplomaCount(ins.toetsen, 'diploma')} tafeldiploma's (van de 10 tafels)`} />
        <Tile label="Tafeltoetsen" value={toetsValue(toetsOnly)} sub={toetsOnly.length ? `${toetsOnly.length} keer gedaan` : 'nog niet gedaan'} />
      </div>

      <Charts ins={ins} series={series} />

      <div className="card">
        <h3 className="side-title">Per tafel</h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Tafel</th><th>Sommen</th><th>Goed</th><th>Tijd</th><th>Tijd begin → nu</th><th>Kent</th></tr>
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
        <div className="chart-note">
          Tijd is de mediaan van de goede antwoorden. <b>Begin → nu</b> zet de eerste {EARLY_LATE} sommen van een tafel naast de
          laatste {EARLY_LATE} (zolang er nog geen {EARLY_LATE * 2} zijn: de eerste helft naast de tweede helft), zodat je ziet of een tafel
          sneller gaat. <b>Kent</b> is het aantal sommen van die tafel op Goed of Super.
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

// compare: the latest day (or week, once there are two) next to the one
// before, for the tile under the total.
function compare(ins: Insights, what: 'accuracy' | 'speed'): string {
  const weeks = ins.weekly.length >= 2
  const list = weeks ? ins.weekly : ins.daily
  const fmt = (s: Stat) => (what === 'accuracy' ? pct(s.accuracy) : secs(s.median_ms))
  const name = (d: DayStat, i: number) => {
    if (weeks) return i === list.length - 1 && d.day === mondayOf(today()) ? 'deze week' : `week ${d.week}`
    return d.day === today() ? 'vandaag' : dayLabel(d.day)
  }
  const last = list[list.length - 1]
  if (!last) return ''
  const prev = list[list.length - 2]
  if (!prev) return `${name(last, list.length - 1)} ${fmt(last)}`
  return `${name(last, list.length - 1)} ${fmt(last)}, ${weeks ? `week ${prev.week}` : dayLabel(prev.day)} ${fmt(prev)}`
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

// The charts per day or per week. Sums, accuracy and speed are split per
// times table: a day of table 1 and a day of table 3 are not alike.

const KLAAR_UITLEG = 'Een som is klaar als ze hem de laatste 3 keer goed had en de middelste van die 3 tijden binnen de tijd per som van de toets lag; bijna als die tijd binnen 1,6 keer zo lang lag (bij 2,5 s: 4 s). Klaar telt als een hele som, bijna als een halve. Elke som telt één keer, dus een makkelijke en een moeilijke tafel wegen even zwaar. Het tafeldiploma (antwoord met OK) telt niet mee.'

// EARLY_LATE matches earlyLate in internal/store/insights.go.
const EARLY_LATE = 20
// A point in a line per table needs this many answers (right answers for
// the time): a median of two answers says little.
const MIN_POINT = 5

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function mondayOf(day: string): string {
  const d = new Date(day + 'T12:00')
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const shortDate = (d: string) => new Date(d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
function weekLabel(d: DayStat): string {
  const end = new Date(d.day + 'T12:00')
  end.setDate(end.getDate() + 6)
  const e = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`
  return `Week ${d.week} (${shortDate(d.day)} t/m ${shortDate(e)}, ${d.days} ${d.days === 1 ? 'dag' : 'dagen'})`
}

// A series is one table, or the tables folded together as "the rest". The
// categorical palette has room for six tables and a grey rest (never more
// hues): the tables of the child's own groep get a colour of their own.
// The colour stays with the table whatever the period shows.
type Series = { key: string; label: string; tables: number[]; color: string }
const HUES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17']
const REST = '#a39db3'
function seriesFor(groep: number): Series[] {
  const own = groep >= 5 ? [3, 4, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 10]
  const rest = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((t) => !own.includes(t))
  return [
    ...own.map((t, i) => ({ key: `t${t}`, label: `Tafel ${t}`, tables: [t], color: HUES[i] })),
    { key: 'rest', label: `Tafels ${rest.join(', ').replace(/, (\d+)$/, ' en $1')}`, tables: rest, color: REST },
  ]
}

// part: the answers of one series in a day or week. For the folded rest
// the time is the median per table weighted by its right answers.
function part(d: DayStat, s: Series): Stat {
  const ps = d.tables.filter((p) => s.tables.includes(p.table))
  const answers = ps.reduce((n, p) => n + p.answers, 0)
  const correct = ps.reduce((n, p) => n + p.correct, 0)
  const median = correct ? ps.reduce((n, p) => n + p.median_ms * p.correct, 0) / correct : 0
  return { answers, correct, accuracy: answers ? correct / answers : 0, median_ms: Math.round(median) }
}

type Plot = { label: string; title: string }
// tips, when given, replace the formatted value in the tooltip.
type Line = { label: string; color: string; values: (number | null)[]; dashed?: boolean; tips?: string[] }

function Charts({ ins, series }: { ins: Insights; series: Series[] }) {
  const k = ins.toetsklaar
  const [week, setWeek] = useState(false)
  const list = (week ? ins.weekly : ins.daily).slice(week ? -12 : -21)
  const per = week ? 'per week' : 'per dag'
  const plots: Plot[] = list.map((d) => week
    ? { label: `wk ${d.week}`, title: weekLabel(d) }
    : { label: `${d.day.slice(8, 10)}-${d.day.slice(5, 7)}`, title: dayLabel(d.day) })
  // Only the series that occur in this period, in their fixed order.
  const used = series.filter((s) => list.some((d) => part(d, s).answers > 0))
  const count: Line[] = used.map((s) => ({ label: s.label, color: s.color, values: list.map((d) => part(d, s).answers) }))
  const acc: Line[] = [
    ...used.map((s) => ({ label: s.label, color: s.color, values: list.map((d) => { const p = part(d, s); return p.answers >= MIN_POINT ? p.accuracy * 100 : null }) })),
    { label: 'Alles samen', color: 'var(--ink-2)', dashed: true, values: list.map((d) => (d.answers ? d.accuracy * 100 : null)) },
  ]
  const speed: Line[] = [
    ...used.map((s) => ({ label: s.label, color: s.color, values: list.map((d) => { const p = part(d, s); return p.correct >= MIN_POINT ? p.median_ms / 1000 : null }) })),
    { label: 'Alles samen', color: 'var(--ink-2)', dashed: true, values: list.map((d) => (d.correct ? d.median_ms / 1000 : null)) },
  ]
  const minutes: Line[] = [
    { label: 'In de sommen', color: 'var(--purple)', values: list.map((d) => d.minutes) },
    { label: 'Tussendoor', color: '#cdb8ff', values: list.map((d) => d.between) },
  ]
  const sec = (v: number) => `${v.toFixed(1).replace('.', ',')} s`
  return (
    <>
      <div className="chart-head">
        <div className="seg" role="group" aria-label="periode">
          <button className={week ? '' : 'on'} onClick={() => setWeek(false)}>Per dag</button>
          <button className={week ? 'on' : ''} onClick={() => setWeek(true)}>Per week</button>
        </div>
        <div className="muted">
          {week ? `${list.length} ${list.length === 1 ? 'week' : 'weken'}` : `de laatste ${list.length} oefendagen`}; tik op een {week ? 'week' : 'dag'} voor de cijfers.
        </div>
      </div>
      <ChartCard title={`Toetsklaar ${per}`} note={`${KLAAR_UITLEG} ${week ? 'Een week toont de stand op de laatste oefendag van die week.' : 'De stand aan het eind van elke oefendag.'}`}>
        <Chart plots={plots} lines={[{
          label: 'Toetsklaar', color: 'var(--purple)', values: list.map((d) => klaarScore(d, k.total) * 100),
          tips: list.map((d) => `${Math.round(klaarScore(d, k.total) * 100)}%: ${d.ready} klaar en ${d.near} bijna van de ${k.total} sommen`),
        }]} kind="line" max={100} wide
          fmt={(v) => `${Math.round(v)}%`} />
      </ChartCard>
      <div className="chart-row two">
        <ChartCard title={`Minuten ${per}`} note="de hele staaf is de tijd in de app; een pauze van meer dan 5 minuten telt als gestopt. In de sommen: van begin tot eind van elke ronde (meer dan 2 minuten op één som telt als 2). Tussendoor: uitslag, diploma, het volgende spel kiezen, de stal">
          <Legend lines={minutes} />
          <Chart plots={plots} lines={minutes} kind="stack" fmt={(v) => `${Math.round(v)} min`} />
        </ChartCard>
        <ChartCard title={`Sommen ${per}`} note="per tafel gestapeld; ook de sommen uit toetsen en diploma's">
          <Legend lines={count} />
          <Chart plots={plots} lines={count} kind="stack" fmt={(v) => `${v} sommen`} />
        </ChartCard>
        <ChartCard title={`Percentage goed ${per}`} note={`een lijn per tafel, een punt op een ${week ? 'week' : 'dag'} met minstens ${MIN_POINT} sommen van die tafel; gestreept is alles samen`}>
          <Legend lines={acc} />
          <Chart plots={plots} lines={acc} kind="line" fmt={(v) => `${Math.round(v)}%`} max={100} />
        </ChartCard>
        <ChartCard title={`Antwoordtijd ${per}`} note={`mediaan van de goede antwoorden, lager is sneller; een punt vanaf ${MIN_POINT} goede antwoorden`}>
          <Legend lines={speed} />
          <Chart plots={plots} lines={speed} kind="line" fmt={sec} />
        </ChartCard>
      </div>
    </>
  )
}

function Legend({ lines }: { lines: Line[] }) {
  return (
    <div className="legend">
      {lines.map((l) => (
        <span key={l.label} className="legend-item">
          <span className={`swatch ${l.dashed ? 'dashed' : ''}`} style={{ background: l.dashed ? undefined : l.color, borderColor: l.color }} />
          {l.label}
        </span>
      ))}
    </div>
  )
}

// Chart: bars (one series), stacked bars or lines (a series per table),
// thin marks, a recessive grid, and a tooltip with every series on hover
// or tap.
function Chart({ plots, lines, fmt, kind, max, wide }: { plots: Plot[]; lines: Line[]; fmt: (v: number) => string; kind: 'bar' | 'stack' | 'line'; max?: number; wide?: boolean }) {
  const [hover, setHover] = useState<number | null>(null)
  const ref = useRef<SVGSVGElement>(null)
  // A wide chart spans the page; a wider viewBox keeps its text as small.
  const W = wide ? 680 : 320, H = 160, L = 30, R = 8, T = 12, B = 24
  const n = plots.length
  const totals = plots.map((_, i) => lines.reduce((s, l) => s + (l.values[i] ?? 0), 0))
  const peak = kind === 'line' ? Math.max(1, ...lines.flatMap((l) => l.values.filter((v): v is number => v !== null))) : Math.max(1, ...totals)
  const top = max ?? niceMax(peak)
  const x = (i: number) => (n === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (n - 1))
  const bw = Math.max(4, Math.min(22, ((W - L - R) / Math.max(1, n)) * 0.6))
  const xb = (i: number) => L + ((i + 0.5) * (W - L - R)) / n
  const y = (v: number) => T + (1 - v / top) * (H - T - B)
  const px = kind === 'line' ? x : xb
  const ticks = [0, top / 2, top]
  const pick = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box || !n) return
    const sx = ((clientX - box.left) / box.width) * W
    let best = 0
    plots.forEach((_, i) => { if (Math.abs(px(i) - sx) < Math.abs(px(best) - sx)) best = i })
    setHover(best)
  }
  // A table's line joins its own points and skips the days without enough
  // sums of that table, so its course stays visible across the days.
  const segments = (l: Line) => {
    const pts = l.values.flatMap((v, i) => (v === null ? [] : [`${x(i)},${y(v)}`]))
    return pts.length > 1 ? [pts] : []
  }
  const tipLeft = hover === null ? 0 : Math.min(80, Math.max(20, (px(hover) / W) * 100))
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
        {plots.map((p, i) => (i === 0 || i === n - 1 || n <= (wide ? 14 : 7) ? (
          <text key={i} x={px(i)} y={H - 6} className="axis" textAnchor={n > 1 && i === 0 && kind === 'line' ? 'start' : n > 1 && i === n - 1 && kind === 'line' ? 'end' : 'middle'}>
            {p.label}
          </text>
        ) : null))}
        {kind !== 'line' && plots.map((p, i) => {
          // Stacked from the baseline, a 2px surface gap between the parts;
          // only the top part has rounded corners.
          let base = y(0)
          const parts = lines.map((l) => l.values[i] ?? 0)
          const last = parts.reduce((k, v, j) => (v > 0 ? j : k), -1)
          return (
            <g key={p.label + i} className={`stack ${hover === i ? 'on' : ''}`}>
              {parts.map((v, j) => {
                if (v <= 0) return null
                const h = y(0) - y(v)
                const yy = base - h
                base = yy
                const gap = j === last ? 0 : Math.min(2, h / 2)
                return j === last
                  ? <path key={j} d={roundedBar(xb(i) - bw / 2, yy, bw, h)} fill={lines[j].color} />
                  : <rect key={j} x={xb(i) - bw / 2} y={yy + gap} width={bw} height={Math.max(0, h - gap)} fill={lines[j].color} />
              })}
            </g>
          )
        })}
        {kind === 'line' && lines.map((l) => (
          <g key={l.label}>
            {segments(l).map((pts, k) => (
              <polyline key={k} className="line" points={pts.join(' ')} style={{ stroke: l.color }} strokeDasharray={l.dashed ? '5 4' : undefined} />
            ))}
            {!l.dashed && l.values.map((v, i) => (v === null ? null : (
              <circle key={i} className="pt" cx={x(i)} cy={y(v)} r={hover === i ? 5 : 4} style={{ fill: l.color }} />
            )))}
          </g>
        ))}
        {hover !== null && <line className="cross" x1={px(hover)} x2={px(hover)} y1={T} y2={H - B} />}
      </svg>
      {hover !== null && plots[hover] && (
        <div className="chart-tip multi" style={{ left: `${tipLeft}%` }}>
          <b>{plots[hover].title}</b>
          {kind === 'stack' && <div>{fmt(totals[hover])} in totaal</div>}
          {lines.map((l) => {
            const v = l.values[hover]
            if (v === null || (kind !== 'line' && !v)) return null
            return (
              <div key={l.label} className="tip-row">
                {lines.length > 1 && <span className={`swatch ${l.dashed ? 'dashed' : ''}`} style={{ background: l.dashed ? undefined : l.color, borderColor: l.color }} />}
                {lines.length > 1 ? `${l.label}: ` : ''}{l.tips?.[hover] ?? fmt(v)}
              </div>
            )
          })}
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
  // Both answers first, so the diplomas do not show up a moment later.
  const [loaded, setLoaded] = useState(false)
  const reload = () => Promise.allSettled([api.toetsen().then(setToetsen), api.diplomas().then((d) => setKinds(d.kinds))])
  useEffect(() => { reload().then(() => setLoaded(true)) }, [])
  useWaiting(!loaded)
  if (!loaded || !toetsen) return null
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
            {kinds.filter((k) => k.tries > 0).map((k) => (
              <span key={k.key}>
                {' '}Lukt het {k.title.toLowerCase()} van een tafel {k.tries} keer achter elkaar niet, dan oefent het kind eerst: {k.practise} sommen
                van die tafel goed in een spel, daarna mag het weer {k.tries} keer.
              </span>
            ))}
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
