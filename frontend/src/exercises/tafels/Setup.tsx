// Keersommen: choose the tables and the game, then the story worlds (the
// Heksenbos, the Elfendorp, the Eenhoornvallei: a card each), and below
// that the road to the tests: per table a tafeldiploma and a sneldiploma,
// then the test.
import { useEffect, useRef, useState } from 'react'
import { Loading, StarCount, SuperStar, TopBar } from '../../components/common'
import { Gift, Lock, MapIcon } from '../../components/Icons'
import { api, secs, type Player, type Progress, type ToetsInfo } from '../../lib/api'
import { go } from '../../lib/router'
import { sfx } from '../../lib/sound'
import { defaultTables } from '../registry'
import { DiplomaStamp, TABLE_COLORS, diplomaRoute, hasDiploma } from './Diploma'
import { preload } from './doolhof/stage'
import { worldOfLevel } from './doolhof/worlds'
import { Scene } from './heks/Scenes'
import { WORLDS, storiesDone, storyRoute } from './heks/stories'
import { shadeOf, trickySums } from './questions'

// lockedTables: the tables that are still closed for this player (6, 7, 8
// and 9 until the Tafeltoets groep 4 is passed; the server decides).
export const lockedTables = (progress: Progress | null | undefined): number[] =>
  Object.keys(progress?.locked_tables ?? {}).map(Number).sort((a, b) => a - b)

// tablesOf: the tables the player practises: its own choice, or else what
// its groep usually practises, without the tables that are still closed.
export function tablesOf(player: Player, progress?: Progress | null): number[] {
  const locked = lockedTables(progress)
  const open = (list: number[]) => list.filter((t) => !locked.includes(t))
  const t = player.prefs?.tafels?.tables
  const own = Array.isArray(t) && t.length > 0 ? open([...t].sort((a, b) => a - b)) : []
  if (own.length > 0) return own
  const usual = open(defaultTables(player.groep))
  return usual.length > 0 ? usual : open(defaultTables(4))
}

// list writes tables as "6, 7, 8 en 9".
const list = (t: number[]) => (t.length > 1 ? `${t.slice(0, -1).join(', ')} en ${t[t.length - 1]}` : t.join(''))

export function TafelsSetup({ player, onPlayer }: { player: Player; onPlayer: (p: Player) => void }) {
  const [chosen, setTables] = useState<number[]>(tablesOf(player))
  const [progress, setProgress] = useState<Progress | null>(null)
  const [toetsen, setToetsen] = useState<ToetsInfo[]>([])
  const saveTimer = useRef<number | undefined>(undefined)

  // The page waits for both answers, so it is drawn once: no cards that
  // change and no diplomas that show up a moment later.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    Promise.allSettled([
      api.progress(player.id, 'tafels').then(setProgress),
      api.toetsen().then(setToetsen),
    ]).then(() => setReady(true))
    preload()
  }, [player.id])

  // A table that is still closed is never part of the choice.
  const shutTables = lockedTables(progress)
  const tables = chosen.filter((t) => !shutTables.includes(t))
  const opener = toetsen.find((t) => t.key === progress?.locked_tables?.[String(shutTables[0])])
  const update = (next: number[]) => {
    const sorted = [...new Set(next)].filter((t) => !shutTables.includes(t)).sort((a, b) => a - b)
    setTables(sorted)
    const prefs = { ...player.prefs, tafels: { ...player.prefs?.tafels, tables: sorted } }
    onPlayer({ ...player, prefs })
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => api.setPrefs(player.id, prefs).catch(() => {}), 400)
  }
  const toggle = (t: number) => {
    sfx.tap()
    update(tables.includes(t) ? tables.filter((x) => x !== t) : [...tables, t])
  }

  const tricky = progress ? trickySums(tables, progress.cells).length : 0
  const best = progress?.best ?? {}
  const none = tables.length === 0
  const start = (mode: string) => {
    if (none) return
    sfx.tap()
    go(`p/${player.id}/rekenen/tafels/spel/${mode}`)
  }

  if (!ready) return <Loading />
  return (
    <div className="page">
      <TopBar back={() => go(`p/${player.id}/rekenen`)} title="Keersommen" right={<StarCount n={player.stars} />} />

      <section className="card">
        <h2 className="section-title">Welke tafels ga je oefenen?</h2>
        <div className="table-bubbles">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((t) => {
            const on = tables.includes(t)
            const shut = shutTables.includes(t)
            return (
              <button
                key={t}
                className={`table-bubble ${on ? 'on' : ''} ${shut ? 'locked' : ''}`}
                style={{ ['--c' as string]: TABLE_COLORS[t - 1] }}
                onClick={() => toggle(t)}
                aria-pressed={on}
                disabled={shut}
              >
                <span className="tb-num">{t}</span>
                <span className="tb-label">tafel</span>
                {on && <span className="tb-check">✓</span>}
                {shut && <span className="tbl-lock"><Lock size={26} /></span>}
              </button>
            )
          })}
        </div>
        <div className="preset-row">
          <button className="pill-btn" onClick={() => update(defaultTables(4))}>Groep 4: 1, 2, 3, 4, 5, 10</button>
          <button className="pill-btn" onClick={() => update([1, 2, 5, 10])}>Makkelijk: 1, 2, 5, 10</button>
          <button className="pill-btn" onClick={() => update([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])}>{shutTables.length > 0 ? 'Alle open tafels' : 'Alle tafels'}</button>
          <button className="pill-btn subtle" onClick={() => update([])}>Niets</button>
        </div>
        {none && <div className="hint">Kies minstens één tafel.</div>}
        {shutTables.length > 0 && (
          <div className="lock-note">
            <Lock size={24} />
            <span>De {shutTables.length === 1 ? 'tafel' : 'tafels'} van {list(shutTables)} {shutTables.length === 1 ? 'gaat' : 'gaan'} open als je de <b>{opener?.title ?? 'toets'}</b> hebt gehaald. Eerst deze tafels heel goed leren!</span>
          </div>
        )}
      </section>

      <h2 className="section-title center">Kies je spel</h2>
      <div className="mode-grid">
        <button className="mode-card reis" disabled={none} onClick={() => start('reis')}>
          <div className="mode-art">
            <svg viewBox="0 0 120 70" width="150">
              {['#ff5f7e', '#ffa53b', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff'].map((c, i) => (
                <path key={c} d={`M${10 + i * 5} 66 A${50 - i * 5} ${50 - i * 5} 0 0 1 ${110 - i * 5} 66`} stroke={c} strokeWidth="5" fill="none" />
              ))}
            </svg>
          </div>
          <div className="mode-title">Regenboogreis</div>
          <div className="mode-text">Reis over de regenboog naar het kasteel. 15 sommen goed en je bent er!</div>
          {best.reis ? <div className="mode-best">Record: {best.reis}</div> : <div className="mode-best new">Nog niet gespeeld</div>}
        </button>
        <button className="mode-card jacht" disabled={none} onClick={() => start('jacht')}>
          <div className="mode-art">
            <svg viewBox="0 0 120 70" width="150">
              {[[25, 30, 14], [60, 22, 20], [95, 34, 12], [42, 56, 9], [82, 58, 10]].map(([x, y, r], i) => (
                <polygon key={i} fill="#ffd45c" stroke="#f0a500" strokeWidth="2" strokeLinejoin="round"
                  points={Array.from({ length: 10 }, (_, k) => { const rr = k % 2 ? r * 0.45 : r; const a = (k * Math.PI) / 5 - Math.PI / 2; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}` }).join(' ')} />
              ))}
            </svg>
          </div>
          <div className="mode-title">Sterrenjacht</div>
          <div className="mode-text">Eén minuut! Hoeveel sterren vang jij? Snel antwoorden geeft extra punten.</div>
          {best.jacht ? <div className="mode-best">Record: {best.jacht}</div> : <div className="mode-best new">Nog niet gespeeld</div>}
        </button>
        <button className="mode-card lastig" disabled={none} onClick={() => start('lastig')}>
          <div className="mode-art">
            <svg viewBox="0 0 120 70" width="150">
              <path d="M60 64 C20 40 18 12 40 10 C50 9 57 16 60 22 C63 16 70 9 80 10 C102 12 100 40 60 64 Z" fill="#ff6fae" stroke="#fff" strokeWidth="3" />
              <text x="60" y="44" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{tricky}</text>
            </svg>
          </div>
          <div className="mode-title">Lastige sommen</div>
          <div className="mode-text">
            {tricky > 0
              ? `Oefen de ${tricky === 1 ? 'som' : `${tricky} sommen`} die nog moeilijk of langzaam ${tricky === 1 ? 'is' : 'zijn'}. Dan worden ze makkelijk!`
              : 'Alles gaat al snel! Oefen je langzaamste sommen, dan worden ze nog sneller.'}
          </div>
          {best.lastig ? <div className="mode-best">Record: {best.lastig}</div> : <div className="mode-best new">Nog niet gespeeld</div>}
        </button>
      </div>

      <button className="dh-banner" disabled={none} onClick={() => start('doolhof')}>
        <MazeArt />
        <span className="dh-banner-text">
          <span className="dh-banner-title">Doolhof</span>
          <span>Vind de weg in een echt 3D-doolhof en red de verdwaalde dieren!</span>
          <span className="dh-banner-foot">
            {progress?.mazes
              ? <><span className="mode-best">{progress.mazes * 3} dieren gered</span><span className="go-chip">Doolhof {progress.mazes + 1}: {worldOfLevel(progress.mazes + 1).title}</span></>
              : <span className="go-chip">Nieuw!</span>}
          </span>
        </span>
      </button>

      <div className="super-hint">
        <SuperStar size={54} />
        <span><b>De superster</b>Drie sterren is de hoogste score. Speel je een ronde helemaal perfect (alles goed en supersnel), dan krijg je er een gouden superster bij!</span>
      </div>

      <h2 className="section-title center">Of kies een verhaal</h2>
      <div className="hx-worlds">
        {WORLDS.map((w) => {
          const done = storiesDone(progress, w)
          return (
            <button key={w.mode} className={`hx-banner ${w.theme}`} disabled={none} onClick={() => { if (!none) { w.page(); go(storyRoute(player.id, w.mode)) } }}>
              <span className="hx-banner-art"><Scene k={w.cover} /></span>
              <span className="hx-banner-text">
                <span className="hx-banner-title">{w.title}</span>
                <span>{w.banner}</span>
              </span>
              <span className="hx-banner-foot">
                {done > 0
                  ? <span className="mode-best">{done} van de {w.stories.length} verhalen uit</span>
                  : <span className="go-chip">{w.mode === 'heks' ? `${w.stories.length} verhalen` : 'Nieuw!'}</span>}
              </span>
            </button>
          )
        })}
      </div>

      <h2 className="section-title center">Diploma's en toetsen</h2>
      {toetsen.map((t, ti) => {
        // Tables that an earlier test already showed are not repeated.
        const earlier = toetsen.slice(0, ti).flatMap((x) => x.need)
        const own = t.need.filter((tb) => !earlier.includes(tb))
        const st = progress?.toetsen?.[t.key]
        const locked = !!st?.locked
        return (
          <section key={t.key} className="card road">
            <h3 className="road-title">Op weg naar de {t.title}</h3>
            {own.some((tb) => shutTables.includes(tb)) && (
              <div className="lock-note">
                <Lock size={24} />
                <span>Deze tafels gaan open als je de <b>{opener?.title ?? 'toets'}</b> hebt gehaald.</span>
              </div>
            )}
            <div className="road-text">
              Haal van elke tafel eerst het <b>tafeldiploma</b> (zonder klok) en daarna het <b>sneldiploma</b> (met klok).
              {own.length < t.need.length ? ' De sneldiploma\'s van de tafels hierboven tellen ook mee.' : ''} Heb je ze allemaal? Dan gaat de toets open!
            </div>
            <div className="road-nodes">
              {own.map((tb) => {
                const got = hasDiploma(progress, 'diploma', tb)
                const fast = hasDiploma(progress, 'sneldiploma', tb)
                const shut = shutTables.includes(tb)
                const fastLocked = shut || (!got && player.role !== 'ouder')
                return (
                  <div key={tb} className={`road-node ${fast ? 'done' : ''} ${shut ? 'shut' : ''}`} style={{ ['--c' as string]: TABLE_COLORS[tb - 1] }}>
                    <div className="rn-bubble"><span className="rn-num">{tb}</span><span className="rn-label">tafel</span></div>
                    <button className={`stamp-btn ${got ? 'got' : shut ? 'locked' : 'open'}`} disabled={shut} onClick={() => { sfx.tap(); go(diplomaRoute(player.id, tb, 'diploma')) }}>
                      {shut && !got ? <Lock size={30} /> : <DiplomaStamp mode="diploma" size={34} off={!got} />}
                      <span>{got ? 'Diploma ✓' : 'Diploma'}</span>
                    </button>
                    <button className={`stamp-btn ${fast ? 'got' : fastLocked ? 'locked' : 'open'}`} disabled={fastLocked}
                      onClick={() => { sfx.tap(); go(diplomaRoute(player.id, tb, 'sneldiploma')) }}>
                      {fastLocked ? <Lock size={30} /> : <DiplomaStamp mode="sneldiploma" size={34} off={!fast} />}
                      <span>{fast ? 'Snel ✓' : 'Snel'}</span>
                    </button>
                  </div>
                )
              })}
            </div>
            <button className={`toets-banner ${st?.passed_at ? 'passed' : ''} ${locked ? 'locked' : ''}`}
              onClick={() => { sfx.tap(); go(`p/${player.id}/rekenen/tafels/toets/${t.key}`) }}>
              {t.prize.has_image ? <img className="tb-prize" src={api.prizeUrl(t.key, t.prize.updated)} alt="" /> : <span className="tb-gift"><Gift size={80} /></span>}
              <span className="tb-text">
                <b>{t.title}</b>
                <span>
                  {t.count} sommen, {secs(t.limit_ms, t.limit_ms % 1000 ? 1 : 0)} per som, {t.max_mistakes === 0 ? 'geen fouten' : `hooguit ${t.max_mistakes} fout${t.max_mistakes === 1 ? '' : 'en'}`}.
                  {t.prize.title ? ` Haal hem en win: ${t.prize.title}!` : ''}
                </span>
                {st && st.need > 0 && !st.passed_at && (
                  <span className="road-progress">
                    <span className="rp-bar"><span style={{ width: `${(st.have / st.need) * 100}%` }} /></span>
                    <span className="rp-text">{st.have} van de {st.need} sneldiploma's</span>
                  </span>
                )}
              </span>
              {st?.passed_at ? <span className="mode-best">Gehaald!</span>
                : locked ? <span className="tb-lock"><Lock size={44} /></span>
                : <span className="go-chip">{st && st.attempts > 0 ? `Beste: ${st.best_correct} van ${t.count}` : 'Start'}</span>}
            </button>
          </section>
        )
      })}

      <button className="kaart-link card" onClick={() => go(`p/${player.id}/rekenen/tafels/kaart`)}>
        <span className="qi"><MapIcon size={30} /></span>
        <span>
          <b>Tafelkaart</b>: welke sommen ken je al, en welke zijn nog lastig?
        </span>
        {progress && progress.answers > 0 && (
          <span className="kaart-mini">
            {([1, 2, 3, 4] as const).map((k) => {
              const n = progress.cells.filter((c) => shadeOf(c.recent_ms) === k).length
              return n > 0 ? <span key={k} className={`lvl-chip map-${k}`}>{n}</span> : null
            })}
          </span>
        )}
      </button>
    </div>
  )
}

// The picture on the card of the Doolhof: a small maze with a rainbow path.
function MazeArt() {
  return (
    <svg className="dh-banner-art" viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="120" height="100" fill="#bdf0a8" />
      <path d="M22 100V78H50V54H22V30H78V54H100V22" fill="none" stroke="#fff1c9" strokeWidth="18" strokeLinejoin="round" />
      {['#ff5f7e', '#ffa53b', '#ffe14d', '#5fdc8a', '#4fb4ff', '#a77bff'].map((c, i) => (
        <path key={c} d="M22 100V78H50V54H22V30H78V54H100V22" fill="none" stroke={c} strokeWidth={13 - i * 2.2} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      <path d="M8 100V14M8 14H60M36 66H8M36 42H64V88H36M64 66H114M92 40V14H76M114 88V14M78 100V80H100" fill="none" stroke="#2f9150" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 12V12H60M36 40H64V86M64 64H114M92 38V12H76M114 86V12" fill="none" stroke="#5cc766" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M90 24V8h5v4h4V8h4v4h4V8h5v16z" fill="#ff8fc7" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
