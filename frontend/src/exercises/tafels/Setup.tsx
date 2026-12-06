// Keersommen: choose the tables and the game.
import { useEffect, useRef, useState } from 'react'
import { StarCount, TopBar } from '../../components/common'
import { Gift, MapIcon } from '../../components/Icons'
import { api, secs, type Player, type Progress, type ToetsInfo } from '../../lib/api'
import { go } from '../../lib/router'
import { sfx } from '../../lib/sound'
import { defaultTables } from '../registry'
import { trickyList } from './questions'

const TABLE_COLORS = ['#ff6fae', '#ff9f43', '#ffc93c', '#4fd8a8', '#36c2c2', '#57b8ff', '#7d8bff', '#9b6bff', '#c86bff', '#ff7ac6']

export function tablesOf(player: Player): number[] {
  const t = player.prefs?.tafels?.tables
  return Array.isArray(t) && t.length > 0 ? [...t].sort((a, b) => a - b) : defaultTables(player.groep)
}

export function TafelsSetup({ player, onPlayer }: { player: Player; onPlayer: (p: Player) => void }) {
  const [tables, setTables] = useState<number[]>(tablesOf(player))
  const [progress, setProgress] = useState<Progress | null>(null)
  const [toetsen, setToetsen] = useState<ToetsInfo[]>([])
  const saveTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    api.progress(player.id, 'tafels').then(setProgress).catch(() => {})
    api.toetsen().then(setToetsen).catch(() => {})
  }, [player.id])

  const update = (next: number[]) => {
    const sorted = [...new Set(next)].sort((a, b) => a - b)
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

  const tricky = progress ? trickyList(tables, progress.tricky) : []
  const best = progress?.best ?? {}
  const none = tables.length === 0
  const start = (mode: string) => {
    if (none) return
    sfx.tap()
    go(`p/${player.id}/rekenen/tafels/spel/${mode}`)
  }

  return (
    <div className="page">
      <TopBar back={() => go(`p/${player.id}/rekenen`)} title="Keersommen" right={<StarCount n={player.stars} />} />

      <section className="card">
        <h2 className="section-title">Welke tafels ga je oefenen?</h2>
        <div className="table-bubbles">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((t) => {
            const on = tables.includes(t)
            return (
              <button
                key={t}
                className={`table-bubble ${on ? 'on' : ''}`}
                style={{ ['--c' as string]: TABLE_COLORS[t - 1] }}
                onClick={() => toggle(t)}
                aria-pressed={on}
              >
                <span className="tb-num">{t}</span>
                <span className="tb-label">tafel</span>
                {on && <span className="tb-check">✓</span>}
              </button>
            )
          })}
        </div>
        <div className="preset-row">
          <button className="pill-btn" onClick={() => update(defaultTables(4))}>Groep 4: 1, 2, 3, 4, 5, 10</button>
          <button className="pill-btn" onClick={() => update([1, 2, 5, 10])}>Makkelijk: 1, 2, 5, 10</button>
          <button className="pill-btn" onClick={() => update([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])}>Alle tafels</button>
          <button className="pill-btn subtle" onClick={() => update([])}>Niets</button>
        </div>
        {none && <div className="hint">Kies minstens één tafel.</div>}
      </section>

      <h2 className="section-title center">Kies je spel</h2>
      <div className="mode-grid">
        <button className="mode-card reis pop-in" disabled={none} onClick={() => start('reis')}>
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
        <button className="mode-card jacht pop-in" style={{ animationDelay: '0.08s' }} disabled={none} onClick={() => start('jacht')}>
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
        <button className="mode-card lastig pop-in" style={{ animationDelay: '0.16s' }} disabled={none || tricky.length === 0} onClick={() => start('lastig')}>
          <div className="mode-art">
            <svg viewBox="0 0 120 70" width="150">
              <path d="M60 64 C20 40 18 12 40 10 C50 9 57 16 60 22 C63 16 70 9 80 10 C102 12 100 40 60 64 Z" fill="#ff6fae" stroke="#fff" strokeWidth="3" />
              <text x="60" y="44" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{tricky.length || '0'}</text>
            </svg>
          </div>
          <div className="mode-title">Lastige sommen</div>
          <div className="mode-text">
            {tricky.length > 0
              ? `Oefen de ${tricky.length === 1 ? 'som' : `${tricky.length} sommen`} die nog moeilijk ${tricky.length === 1 ? 'is' : 'zijn'}. Dan worden ze makkelijk!`
              : 'Nog geen lastige sommen. Speel eerst een Regenboogreis of Sterrenjacht.'}
          </div>
          {best.lastig ? <div className="mode-best">Record: {best.lastig}</div> : <div className="mode-best new">Nog niet gespeeld</div>}
        </button>
        {toetsen.map((t, i) => {
          const st = progress?.toetsen?.[t.key]
          return (
            <button key={t.key} className={`mode-card toets pop-in ${st?.passed_at ? 'passed' : ''}`} style={{ animationDelay: `${0.24 + i * 0.08}s` }}
              onClick={() => { sfx.tap(); go(`p/${player.id}/rekenen/tafels/toets/${t.key}`) }}>
              <div className="mode-art">
                {t.prize.has_image ? <img className="mode-prize" src={api.prizeUrl(t.key, t.prize.updated)} alt="" /> : <Gift size={70} />}
              </div>
              <div className="mode-title">{t.title}</div>
              <div className="mode-text">
                {t.count} sommen, {secs(t.limit_ms, t.limit_ms % 1000 ? 1 : 0)} per som, {t.max_mistakes === 0 ? 'geen fouten' : `hooguit ${t.max_mistakes} fout${t.max_mistakes === 1 ? '' : 'en'}`}.
                {t.prize.title ? ` Haal hem en win: ${t.prize.title}!` : ''}
              </div>
              {st?.passed_at ? <div className="mode-best">Gehaald!</div> : st && st.attempts > 0 ? <div className="mode-best">Beste: {st.best_correct} van {t.count}</div> : <div className="mode-best new">Nog niet gedaan</div>}
            </button>
          )
        })}
      </div>

      <button className="kaart-link card" onClick={() => go(`p/${player.id}/rekenen/tafels/kaart`)}>
        <span className="qi"><MapIcon size={30} /></span>
        <span>
          <b>Tafelkaart</b>: welke sommen ken je al, en welke zijn nog lastig?
        </span>
        {progress && progress.answers > 0 && (
          <span className="kaart-mini">
            {(['super', 'goed', 'oefenen', 'lastig'] as const).map((l) =>
              progress.levels[l] ? (
                <span key={l} className={`lvl-chip ${l}`}>{progress.levels[l]}</span>
              ) : null,
            )}
          </span>
        )}
      </button>
    </div>
  )
}
