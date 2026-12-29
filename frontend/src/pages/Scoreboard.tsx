// Scorebord: stars per player, and the top 10 of every game.
import { useEffect, useState } from 'react'
import { Avatar, Loading, StarIcon, SuperStar, TopBar, formatDate } from '../components/common'
import { Trophy } from '../components/Icons'
import { api, type Scoreboard as SB } from '../lib/api'
import { go } from '../lib/router'

const TABS = [
  { key: 'sterren', label: 'Sterren' },
  { key: 'reis', label: 'Regenboogreis' },
  { key: 'jacht', label: 'Sterrenjacht' },
  { key: 'lastig', label: 'Lastige sommen' },
  { key: 'doolhof', label: 'Doolhof' },
  { key: 'heks', label: 'Heksenbos' },
  { key: 'elf', label: 'Elfendorp' },
  { key: 'eenhoorn', label: 'Eenhoornvallei' },
  { key: 'toets4', label: 'Toets groep 4' },
  { key: 'toets5', label: 'Toets groep 5' },
]

export function Scoreboard({ playerId }: { playerId?: number }) {
  const [sb, setSb] = useState<SB | null>(null)
  const [tab, setTab] = useState('sterren')
  useEffect(() => {
    api.scoreboard('tafels').then(setSb).catch(() => setSb({ modes: {}, players: [] }))
  }, [])
  const avatarOf = (id: number) => sb?.players.find((p) => p.id === id)?.avatar
  return (
    <div className="page narrow">
      <TopBar back={() => (playerId ? go(`p/${playerId}`) : go(''))} title={<><Trophy size={28} /> Scorebord · Keersommen</>} />
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? 'on' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>
      {!sb ? (
        <Loading />
      ) : tab === 'sterren' ? (
        <div className="card board">
          {sb.players.length === 0 && <p className="muted">Nog geen spelers.</p>}
          {sb.players.map((p, i) => (
            <div key={p.id} className={`board-row ${p.id === playerId ? 'me' : ''}`}>
              <span className={`rank r${i + 1}`}>{i + 1}</span>
              <Avatar k={p.avatar} size={52} />
              <span className="board-name">{p.name}<small>groep {p.groep}</small></span>
              <span className="board-meta">{p.unicorns.length} eenhoorns · {p.answers} sommen · {p.days} {p.days === 1 ? 'dag' : 'dagen'}</span>
              <span className="board-score"><StarIcon size={26} /> {p.stars}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="card board">
          {(sb.modes[tab] ?? []).length === 0 && <p className="muted">Nog niemand heeft dit spel gespeeld. Word jij de eerste?</p>}
          {(sb.modes[tab] ?? []).map((r, i) => (
            <div key={r.id} className={`board-row ${r.player_id === playerId ? 'me' : ''}`}>
              <span className={`rank r${i + 1}`}>{i + 1}</span>
              <Avatar k={avatarOf(r.player_id)} size={52} />
              <span className="board-name">{r.player_name}<small>{formatDate(r.started)}</small></span>
              <span className="board-meta">
                {r.passed ? <b className="passed-chip">Gehaald</b> : Array.from({ length: 3 }, (_, k) => <StarIcon key={k} size={18} filled={k < r.stars} />)}{r.stars >= 4 && <SuperStar size={26} />} {r.correct} goed{r.avg_ms > 0 ? `, ${(r.avg_ms / 1000).toFixed(1).replace('.', ',')} s` : ''}
              </span>
              <span className="board-score">{r.score}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
