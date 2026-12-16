// Tafelkaart: every sum of the tables 1 to 10 coloured by how well it is
// known, and the list of sums that are still tricky.
import { useEffect, useState } from 'react'
import { Loading, StarCount, TopBar } from '../../components/common'
import { api, type Cell, type Level, type Player, type Progress } from '../../lib/api'
import { go } from '../../lib/router'
import { parseItem, trickyList } from './questions'
import { tablesOf } from './Setup'

const LEVELS: { key: Level; label: string; text: string }[] = [
  { key: 'super', label: 'Super', text: 'goed en snel' },
  { key: 'goed', label: 'Goed', text: 'de laatste keren goed' },
  { key: 'oefenen', label: 'Oefenen', text: 'soms fout, of nog langzaam' },
  { key: 'lastig', label: 'Lastig', text: 'vaak fout' },
  { key: 'nieuw', label: 'Nieuw', text: 'nog niet gedaan' },
]

export function TafelKaart({ player }: { player: Player }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [sel, setSel] = useState<Cell | null>(null)
  useEffect(() => {
    api.progress(player.id, 'tafels').then(setProgress).catch(() => {})
  }, [player.id])
  const tables = tablesOf(player, progress)
  if (!progress) return <Loading />
  const cells = new Map(progress.cells.map((c) => [c.item, c]))
  const inScope = progress.cells.filter((c) => tables.includes(parseItem(c.item).t))
  const known = inScope.filter((c) => c.level === 'goed' || c.level === 'super').length
  const scopeSize = tables.length * 10
  const pctRight = progress.answers > 0 ? Math.round((progress.correct / progress.answers) * 100) : 0

  return (
    <div className="page">
      <TopBar back={() => go(`p/${player.id}/rekenen/tafels`)} title={`Tafelkaart van ${player.name}`} right={<StarCount n={player.stars} />} />
      <div className="kaart-summary card">
        <div className="ks-big">
          <b>{known}</b> van de <b>{scopeSize}</b> sommen van jouw tafels ken je al goed!
        </div>
        <div className="ks-bar"><div style={{ width: `${scopeSize ? (known / scopeSize) * 100 : 0}%` }} /></div>
        <div className="ks-small">
          {progress.answers} sommen geoefend, {pctRight}% goed{progress.days.length > 0 && `, op ${progress.days.length} ${progress.days.length === 1 ? 'dag' : 'dagen'}`}.
        </div>
      </div>

      <div className="kaart-layout">
        <div className="card kaart-card">
          <div className="kaart-grid">
            <div className="kg-corner">×</div>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="kg-head">{i + 1}</div>
            ))}
            {Array.from({ length: 10 }, (_, ti) => {
              const t = ti + 1
              const active = tables.includes(t)
              return [
                <div key={`h${t}`} className={`kg-row ${active ? 'on' : ''}`}>tafel {t}</div>,
                ...Array.from({ length: 10 }, (_, ai) => {
                  const a = ai + 1
                  const c = cells.get(`${a}x${t}`)
                  const lvl = c?.level ?? 'nieuw'
                  return (
                    <button
                      key={`${a}x${t}`}
                      className={`kg-cell ${lvl} ${active ? '' : 'dim'} ${sel?.item === `${a}x${t}` ? 'sel' : ''}`}
                      title={`${a} × ${t} = ${a * t}`}
                      onClick={() => setSel(c ?? { item: `${a}x${t}`, attempts: 0, correct: 0, recent: [], avg_ms: 0, level: 'nieuw' })}
                    >
                      {a * t}
                    </button>
                  )
                }),
              ]
            })}
          </div>
          <div className="legend">
            {LEVELS.map((l) => (
              <span key={l.key} className="legend-item">
                <span className={`kg-cell mini ${l.key}`} /> <b>{l.label}</b> {l.text} {progress.levels[l.key] ? `(${progress.levels[l.key]})` : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="kaart-side">
          {sel && <CellInfo c={sel} />}
          <div className="card">
            <h3 className="side-title">Nog lastig</h3>
            {progress.tricky.length === 0 ? (
              <p className="muted">Er zijn nog geen lastige sommen. Goed bezig!</p>
            ) : (
              <div className="tricky-list">
                {progress.tricky.slice(0, 12).map((c) => {
                  const s = parseItem(c.item)
                  return (
                    <button key={c.item} className={`tricky-chip ${c.level}`} onClick={() => setSel(c)}>
                      {s.a} × {s.t} = <b>{s.a * s.t}</b>
                    </button>
                  )
                })}
              </div>
            )}
            {trickyList(tables, progress.tricky).length > 0 && (
              <button className="big-btn pink full" onClick={() => go(`p/${player.id}/rekenen/tafels/spel/lastig`)}>Oefen de lastige sommen van jouw tafels</button>
            )}
          </div>
          {progress.days.length > 0 && (
            <div className="card">
              <h3 className="side-title">Geoefend</h3>
              <div className="days">
                {progress.days.slice(0, 7).map((d) => (
                  <div key={d.day} className="day-row">
                    <span>{new Date(d.day).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                    <span className="day-bar"><span style={{ width: `${Math.min(100, d.answers * 2)}%` }} /></span>
                    <span>{d.answers}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CellInfo({ c }: { c: Cell }) {
  const s = parseItem(c.item)
  const level = LEVELS.find((l) => l.key === c.level)
  return (
    <div className={`card cell-info ${c.level}`}>
      <div className="ci-sum">{s.a} × {s.t} = {s.a * s.t}</div>
      <div className="ci-level"><span className={`lvl-chip ${c.level}`}>{level?.label}</span></div>
      {c.attempts > 0 ? (
        <>
          <div>{c.attempts} keer gedaan, {c.correct} keer goed.</div>
          {c.avg_ms > 0 && <div>Gemiddeld {(c.avg_ms / 1000).toFixed(1).replace('.', ',')} seconden.</div>}
          <div className="ci-recent">
            {c.recent.map((r, i) => (
              <span key={i} className={r ? 'good' : 'bad'}>{r ? '✓' : '✗'}</span>
            ))}
            <span className="muted"> (nieuwste eerst)</span>
          </div>
        </>
      ) : (
        <div className="muted">Deze som is nog niet gevraagd.</div>
      )}
    </div>
  )
}
