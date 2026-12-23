// Tafelkaart: every sum of the tables 1 to 10 in the same colour as on the
// parent's tijdkaart (shadeOf in questions.ts), without the time, and the
// tricky sums of the chosen tables.
import { useEffect, useState } from 'react'
import { Loading, StarCount, TopBar } from '../../components/common'
import { api, type Cell, type Player, type Progress } from '../../lib/api'
import { go } from '../../lib/router'
import { missed, parseItem, shadeOf, trickySums, type Shade } from './questions'
import { tablesOf } from './Setup'

const SHADES: { key: Shade; label: string; text: string }[] = [
  { key: 1, label: 'Snel', text: 'die weet je meteen' },
  { key: 2, label: 'Bijna snel', text: 'nog een klein beetje oefenen' },
  { key: 3, label: 'Langzaam', text: 'nog even oefenen' },
  { key: 4, label: 'Heel langzaam', text: 'nog veel oefenen' },
  { key: 0, label: 'Nieuw', text: 'nog niet goed gedaan' },
]

// How many tricky sums the list shows; the worst come first.
const LIST_MAX = 12

const emptyCell = (item: string): Cell => ({ item, attempts: 0, correct: 0, recent: [], avg_ms: 0, recent_ms: 0, level: 'nieuw' })
const look = (c: Cell) => `map-${shadeOf(c.recent_ms)} ${missed(c) ? 'miss' : ''}`

export function TafelKaart({ player }: { player: Player }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [sel, setSel] = useState<Cell | null>(null)
  useEffect(() => {
    api.progress(player.id, 'tafels').then(setProgress).catch(() => {})
  }, [player.id])
  const tables = tablesOf(player, progress)
  if (!progress) return <Loading />
  const cells = new Map(progress.cells.map((c) => [c.item, c]))
  const cellOf = (item: string) => cells.get(item) ?? emptyCell(item)
  const tricky = trickySums(tables, progress.cells)
  const scopeSize = tables.length * 10
  const known = scopeSize - tricky.length
  const count = (k: Shade) => progress.cells.filter((c) => shadeOf(c.recent_ms) === k).length
  const pctRight = progress.answers > 0 ? Math.round((progress.correct / progress.answers) * 100) : 0

  return (
    <div className="page">
      <TopBar back={() => go(`p/${player.id}/rekenen/tafels`)} title={`Tafelkaart van ${player.name}`} right={<StarCount n={player.stars} />} />
      <div className="kaart-summary card">
        <div className="ks-big">
          <b>{known}</b> van de <b>{scopeSize}</b> sommen van jouw tafels ken je al goed en snel!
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
                  const c = cellOf(`${a}x${t}`)
                  return (
                    <button
                      key={`${a}x${t}`}
                      className={`kg-cell ${look(c)} ${active ? '' : 'dim'} ${sel?.item === c.item ? 'sel' : ''}`}
                      title={`${a} × ${t} = ${a * t}`}
                      onClick={() => setSel(c)}
                    >
                      {a * t}
                    </button>
                  )
                }),
              ]
            })}
          </div>
          <div className="legend">
            {SHADES.map((l) => (
              <span key={l.key} className="legend-item">
                <span className={`kg-cell mini map-${l.key}`} /> <b>{l.label}</b> {l.text} {l.key > 0 && count(l.key) > 0 ? `(${count(l.key)})` : ''}
              </span>
            ))}
            <span className="legend-item"><span className="kg-cell mini map-1 miss" /> <b>Hoekje</b> pas nog een foutje</span>
          </div>
        </div>

        <div className="kaart-side">
          {sel && <CellInfo c={sel} />}
          <div className="card">
            <h3 className="side-title">Nog lastig</h3>
            {tricky.length === 0 ? (
              <p className="muted">Er zijn geen lastige sommen meer in jouw tafels. Je kent ze allemaal. Knap hoor!</p>
            ) : (
              <div className="tricky-list">
                {tricky.slice(0, LIST_MAX).map((s) => {
                  const c = cellOf(s.item)
                  return (
                    <button key={s.item} className={`tricky-chip ${look(c)}`} onClick={() => setSel(c)}>
                      {s.a} × {s.t} = <b>{s.a * s.t}</b>
                    </button>
                  )
                })}
                {tricky.length > LIST_MAX && <span className="tricky-more muted">en nog {tricky.length - LIST_MAX}</span>}
              </div>
            )}
            {tables.length > 0 && (
              <button className="big-btn pink full" onClick={() => go(`p/${player.id}/rekenen/tafels/spel/lastig`)}>{tricky.length > 0 ? 'Oefen de lastige sommen van jouw tafels' : 'Maak je sommen nog sneller'}</button>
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
  const k = shadeOf(c.recent_ms)
  return (
    <div className={`card cell-info map-${k}`}>
      <div className="ci-sum">{s.a} × {s.t} = {s.a * s.t}</div>
      <div className="ci-level"><span className={`lvl-chip map-${k}`}>{c.attempts > 0 && k === 0 ? 'Nog niet goed' : SHADES.find((l) => l.key === k)?.label}</span></div>
      {c.attempts > 0 ? (
        <>
          <div>{c.attempts} keer gedaan, {c.correct} keer goed.</div>
          {c.recent_ms > 0 && <div>De laatste keren in {(c.recent_ms / 1000).toFixed(1).replace('.', ',')} seconden.</div>}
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
